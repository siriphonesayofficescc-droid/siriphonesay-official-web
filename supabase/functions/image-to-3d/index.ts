// Supabase Edge Function: photo → AI 3D model (GLB) through fal.ai
// Deploy:  supabase functions deploy image-to-3d --no-verify-jwt   (the function checks the signed-in user itself)
// Secrets: supabase secrets set FAL_KEY=xxxx  [FAL_MODEL=tripo3d/h3.1/image-to-3d] [AI_DAILY_LIMIT=5] [AI_FACE_LIMIT=100000]
//
// POST { action: 'submit', image: 'data:image/jpeg;base64,…', designRef }  → { id }
// POST { action: 'status', id }                                            → { status, url?, error? }
// POST { action: 'read', plans: [dataURL…], views: [dataURL…] }           → { reading }  (AI reads floor plans + outside views)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const FAL_KEY = Deno.env.get('FAL_KEY') ?? ''
const MODEL = Deno.env.get('FAL_MODEL') ?? 'tripo3d/h3.1/image-to-3d'
const LIMIT = Number(Deno.env.get('AI_DAILY_LIMIT') ?? '5')
/** mesh detail of new AI models (the first test, without a limit, was 44 MB) */
const FACE_LIMIT = Number(Deno.env.get('AI_FACE_LIMIT') ?? '100000')
/** "Read my plans & pictures": a vision model on fal.ai (billed by tokens, a few US cents per reading) */
// first available one is used (models are retired over time; gemini-2.5-flash was gone by Dec 2026)
const VISION_MODELS = [Deno.env.get('AI_VISION_MODEL'), 'google/gemini-3.7-flash', 'google/gemini-3.6-flash', 'google/gemini-3.5-flash'].filter(Boolean) as string[]
const READ_LIMIT = Number(Deno.env.get('AI_READ_LIMIT') ?? '15')
const ROOM_TYPES = 'master_bed, bed, guest_bed, kids_bed, walkin, dressing, master_bath, bath, guest_bath, living, family, entertainment, lounge, dining, kitchen, kitchen2, pantry, laundry, storage, office, prayer, fitness, maid, utility, garage'
const READ_PROMPT = `You are an architect reading a client's house pictures for a construction company in Laos.
The FIRST {P} image(s) are FLOOR PLANS (one picture may show several floors side by side; read the labels and the room legend).
The other image(s), if any, are OUTSIDE VIEWS of the same house (elevations or perspectives).
Return ONLY one JSON object, no markdown, with exactly these keys:
{
 "floors": number of storeys with rooms (1, 2 or 3; a roof terrace is not a floor),
 "building_width_m": overall width of the building along the street/front side in metres (estimate from typical room sizes: a bedroom is about 4 m, a 2-car garage about 6 m wide),
 "building_depth_m": overall depth front to back in metres,
 "rooms": [ { "floor": 0-based floor index (0 = ground), "type": one of [${ROOM_TYPES}], "qty": count, "name": the label on the plan } ],
 "roof": "flat" | "gable" | "hip" | "shed",
 "roof_terrace": true/false, "balcony": true/false, "pool": true/false, "garden": true/false,
 "parking_cars": number of car spaces (0-4),
 "wall_color": "white" | "off-white" | "beige" | "light-grey" | "grey" | "dark-grey" | "black",
 "feature_material": "none" | "wood" | "stone" | "dark" | "concrete" | "brick",
 "glass": "normal" | "wide" | "wall",
 "finish": "standard" | "premium" | "luxury",
 "style": "modern" | "tropical" | "minimal" | "resort" | "lao" | "industrial" | "nordic",
 "notes": one or two short sentences: what the design is and anything unclear,
 "confidence": "low" | "medium" | "high"
}
Room mapping: foyer, corridor, stairs, lift, atrium, void and terrace are NOT rooms (leave them out).
Powder room or WC = guest_bath. En-suite of the master bedroom = master_bath. Living room = living. Family lounge = family. Lounge or sitting area = lounge.
Gym = fitness. Study or office = office. Media or cinema room = entertainment. Walk-in closet = walkin. Maid room = maid. Laundry = laundry. Garage = garage (also set parking_cars).
Count every bedroom and bathroom. If the pictures are not house plans, return {"floors":0,"notes":"why"}.`
/** a job still unfinished after this long is given up (fal/Tripo normally needs 1–5 minutes) */
const GIVE_UP_MS = 25 * 60 * 1000
/** new Supabase API keys (JSON dictionaries, set by the platform); legacy anon/service_role keys as fallback (retired in 2027) */
function supaKey(dict: string, legacy: string): string {
  try {
    const o = JSON.parse(Deno.env.get(dict) ?? '{}') as Record<string, string>
    const k = o.default ?? Object.values(o)[0]
    if (k) return k
  } catch { /* fall through */ }
  return Deno.env.get(legacy) ?? ''
}
const PUBLIC_KEY = supaKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY')
const SECRET_KEY = supaKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY')
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

/** first .glb URL anywhere in the model output (field names differ between models) */
function findGlb(o: unknown): string | null {
  if (!o) return null
  if (typeof o === 'string') return /^https?:\/\/.+\.glb(\?|$)/i.test(o) ? o : null
  if (Array.isArray(o)) {
    for (const x of o) {
      const r = findGlb(x)
      if (r) return r
    }
    return null
  }
  if (typeof o === 'object') {
    const rec = o as Record<string, unknown>
    // prefer the main mesh
    for (const k of ['model_mesh', 'model_glb', 'glb', 'model', 'mesh']) {
      const r = findGlb(rec[k])
      if (r) return r
      const u = (rec[k] as { url?: string } | undefined)?.url
      if (u && /^https?:/.test(u)) return u
    }
    for (const v of Object.values(rec)) {
      const r = findGlb(v)
      if (r) return r
    }
  }
  return null
}

/** store a customer picture (data: URI) in the public ai-models bucket; providers need a normal web link */
async function storePicture(admin: ReturnType<typeof createClient>, userId: string, dataUrl: string, tag: string): Promise<string | null> {
  const m = /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/.exec(dataUrl)
  if (!m) return null
  const ext = m[1] === 'image/png' ? 'png' : m[1] === 'image/webp' ? 'webp' : 'jpg'
  const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0))
  const path = `${userId}/${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const up = await admin.storage.from('ai-models').upload(path, bytes, { contentType: m[1], upsert: true })
  if (up.error) return null
  return admin.storage.from('ai-models').getPublicUrl(path).data.publicUrl
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (!FAL_KEY) return json({ error: 'The AI 3D service is not configured (FAL_KEY missing).' }, 503)

  // signed-in clients only
  const auth = req.headers.get('Authorization') ?? ''
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, PUBLIC_KEY, { global: { headers: { Authorization: auth } } })
  const { data: u } = await userClient.auth.getUser()
  if (!u?.user) return json({ error: 'Please sign in to create an AI 3D model.' }, 401)
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, SECRET_KEY)
  const body = await req.json().catch(() => ({}))

  if (body.action === 'submit') {
    if (typeof body.image !== 'string' || !body.image.startsWith('data:image/') || body.image.length > 4_000_000) return json({ error: 'Please upload a JPEG or PNG photo under 3 MB.' }, 400)
    // resume this user's unfinished job (a page reload or "try again") instead of paying for a second one
    const recent = new Date(Date.now() - GIVE_UP_MS).toISOString()
    const { data: open } = await admin.from('ai_models').select('id').eq('user_id', u.user.id).in('status', ['queued', 'working']).gte('created_at', recent).order('created_at', { ascending: false }).limit(1).maybeSingle()
    if (open) return json({ id: open.id, resumed: true })
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { count } = await admin.from('ai_models').select('id', { count: 'exact', head: true }).eq('user_id', u.user.id).not('model', 'like', 'read:%').gte('created_at', since)
    if ((count ?? 0) >= LIMIT) return json({ error: `Daily limit reached (${LIMIT} AI models per day). Please try again tomorrow.` }, 429)
    // the provider (Tripo) must download the photo itself: store it and pass a normal web link, not a data: URI
    if (!/^data:image\/(?:jpeg|jpg|png|webp);base64,/.test(body.image)) return json({ error: 'Please upload a JPEG or PNG photo under 3 MB.' }, 400)
    const imageUrl = await storePicture(admin, u.user.id, body.image, 'photo')
    if (!imageUrl) return json({ error: 'Could not upload the photo. Please try again.' }, 500)
    const res = await fetch(`https://queue.fal.run/${MODEL}`, {
      method: 'POST',
      headers: { Authorization: `Key ${FAL_KEY}`, 'Content-Type': 'application/json' },
      // smaller files for phones: limit the mesh detail; colour texture only (no PBR maps)
      body: JSON.stringify({ image_url: imageUrl, texture: true, pbr: false, face_limit: FACE_LIMIT }),
    })
    const q = await res.json().catch(() => ({}))
    if (!res.ok || !q.request_id) return json({ error: 'The AI service could not start. Please try again later.', detail: q }, 502)
    const { data: row, error } = await admin
      .from('ai_models')
      .insert({ user_id: u.user.id, design_ref: String(body.designRef ?? '').slice(0, 40), model: MODEL, request_id: q.request_id, status_url: q.status_url, response_url: q.response_url, status: 'queued' })
      .select('id')
      .single()
    if (error) return json({ error: error.message }, 500)
    return json({ id: row.id })
  }

  if (body.action === 'read') {
    const plans: unknown[] = Array.isArray(body.plans) ? body.plans.slice(0, 3) : []
    const views: unknown[] = Array.isArray(body.views) ? body.views.slice(0, 4) : []
    if (!plans.length) return json({ error: 'Please add at least one floor-plan picture.' }, 400)
    const pics = [...plans, ...views]
    if (pics.some((x) => typeof x !== 'string' || !/^data:image\/(?:jpeg|jpg|png|webp);base64,/.test(x) || x.length > 3_000_000)) return json({ error: 'Please use JPEG or PNG pictures under 2 MB each.' }, 400)
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { count } = await admin.from('ai_models').select('id', { count: 'exact', head: true }).eq('user_id', u.user.id).like('model', 'read:%').gte('created_at', since)
    if ((count ?? 0) >= READ_LIMIT) return json({ error: `Daily limit reached (${READ_LIMIT} readings per day). Please try again tomorrow.` }, 429)
    const urls: string[] = []
    for (const [i, p] of pics.entries()) {
      const url = await storePicture(admin, u.user.id, p as string, i < plans.length ? 'plan' : 'view')
      if (!url) return json({ error: 'Could not upload the pictures. Please try again.' }, 500)
      urls.push(url)
    }
    let res: Response | null = null
    let out: any = null
    let used = ''
    for (const model of VISION_MODELS) {
      used = model
      res = await fetch('https://fal.run/openrouter/router/vision', {
        method: 'POST',
        headers: { Authorization: `Key ${FAL_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, image_urls: urls, prompt: READ_PROMPT.replace('{P}', String(plans.length)), temperature: 0.1, max_tokens: 8000, reasoning: true }),
      })
      out = await res.json().catch(() => null)
      // try the next model only when this one is retired or unknown
      if (res.ok || !/no longer available|not a valid model|unknown model|no provider/i.test(JSON.stringify(out?.detail ?? ''))) break
    }
    if (!res) return json({ error: 'The AI could not read the pictures right now. Please try again later.' }, 502)
    const text: string = typeof out?.output === 'string' ? out.output : ''
    let reading: Record<string, unknown> | null = null
    // the answer may contain the model's reasoning before the JSON: take the last object that has "floors"
    for (let i = text.indexOf('{'); i >= 0 && !reading; i = text.indexOf('{', i + 1)) {
      try {
        const o = JSON.parse(text.slice(i, text.lastIndexOf('}') + 1))
        if (o && typeof o === 'object' && 'floors' in o) reading = o
      } catch { /* not here */ }
    }
    const ok = res.ok && reading && Number(reading.floors) >= 1
    await admin.from('ai_models').insert({
      user_id: u.user.id, design_ref: String(body.designRef ?? '').slice(0, 40), model: `read:${used}`, request_id: 'read', status_url: '', response_url: '',
      status: ok ? 'done' : 'failed', error: ok ? null : JSON.stringify(out?.detail ?? text ?? 'no answer').slice(0, 300), done_at: new Date().toISOString(),
    })
    if (!res.ok) return json({ error: 'The AI could not read the pictures right now. Please try again later.', detail: out?.detail }, 502)
    if (!ok) return json({ error: (reading?.notes as string) || 'The AI could not find a house floor plan in these pictures.' }, 422)
    return json({ reading, cost: out?.usage?.cost })
  }

  if (body.action === 'status') {
    const { data: row } = await admin.from('ai_models').select('*').eq('id', body.id).eq('user_id', u.user.id).maybeSingle()
    if (!row) return json({ error: 'Not found' }, 404)
    if (row.status === 'done' || row.status === 'failed') return json({ status: row.status, url: row.glb_url, error: row.error })
    const r = await fetch(`${row.status_url}?logs=1`, { headers: { Authorization: `Key ${FAL_KEY}` } }).catch(() => null)
    const s = r ? await r.json().catch(() => null) : null
    const staff = await admin.from('profiles').select('role').eq('id', u.user.id).maybeSingle().then((x) => x.data?.role && x.data.role !== 'customer')
    const debug = staff ? { fal: { http: r?.status, ...(s ?? {}), logs: Array.isArray(s?.logs) ? s.logs.slice(-5) : undefined } } : {}
    if (!s || !s.status) return json({ status: row.status, ...debug })
    if (s.status !== 'COMPLETED') {
      if (Date.now() - new Date(row.created_at).getTime() > GIVE_UP_MS) {
        await admin.from('ai_models').update({ status: 'failed', error: 'Timed out at the AI provider.' }).eq('id', row.id)
        return json({ status: 'failed', error: 'The AI service is very busy right now. Please try again later.', ...debug })
      }
      const st = s.status === 'IN_PROGRESS' ? 'working' : 'queued'
      if (st !== row.status) await admin.from('ai_models').update({ status: st }).eq('id', row.id)
      return json({ status: st, position: s.queue_position, ...debug })
    }
    const out = await fetch(row.response_url, { headers: { Authorization: `Key ${FAL_KEY}` } }).then((r) => r.json()).catch(() => null)
    const glb = findGlb(out)
    if (!glb) {
      const d0 = Array.isArray(out?.detail) ? out.detail[0] : null
      const why = d0 ? `${d0.type}: ${d0.msg}` : JSON.stringify(out?.detail ?? out ?? 'no output').slice(0, 300)
      await admin.from('ai_models').update({ status: 'failed', error: `No 3D model was returned: ${why}` }).eq('id', row.id)
      return json({ status: 'failed', error: 'The AI could not build a 3D model from this photo. Try a clearer photo of the whole house.', ...(staff ? { fal: JSON.stringify(out?.detail ?? out).slice(0, 500) } : {}) })
    }
    // keep a permanent copy (provider links expire)
    const bytes = new Uint8Array(await (await fetch(glb)).arrayBuffer())
    const path = `${u.user.id}/${row.id}.glb`
    const up = await admin.storage.from('ai-models').upload(path, bytes, { contentType: 'model/gltf-binary', upsert: true })
    const url = up.error ? glb : admin.storage.from('ai-models').getPublicUrl(path).data.publicUrl
    await admin.from('ai_models').update({ status: 'done', glb_url: url, done_at: new Date().toISOString() }).eq('id', row.id)
    return json({ status: 'done', url })
  }
  return json({ error: 'Unknown action' }, 400)
})
