import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { backendEnabled, useAuth } from '../../lib/backend'
import { aiModelAvailable, readPlans } from '../aiModel'
import { cleanRooms, designFromReading, readingSize, type PlanReading } from '../aiPlan'
import { roomLabel } from '../layout'
import { shrinkPicture } from '../planImage'
import type { Design, RoomType } from '../types'

/**
 * "Build from my plans & pictures": the customer uploads floor-plan pictures (and outside views);
 * the AI reads floors, rooms, size and look; the editable house is rebuilt from that reading,
 * so the floor plan, the inside view and the price follow.
 */
export default function ReadPlans({ d, setD, lang, onApplied }: { d: Design; setD: (fn: (p: Design) => Design) => void; lang: 'en' | 'lo'; onApplied?: () => void }) {
  const { user } = useAuth()
  const planInput = useRef<HTMLInputElement>(null)
  const viewInput = useRef<HTMLInputElement>(null)
  const [plans, setPlans] = useState<string[]>([])
  const [views, setViews] = useState<string[]>([])
  const [front, setFront] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [reading, setReading] = useState<PlanReading | null>(null)
  const [done, setDone] = useState<string[] | null>(null)

  const add = async (files: File[], kind: 'plan' | 'view') => {
    if (!files.length) return
    setErr('')
    try {
      const pics = await Promise.all(files.map((f) => shrinkPicture(f, 1600, 0.82)))
      if (kind === 'plan') setPlans((p) => [...p, ...pics].slice(0, 3))
      else setViews((v) => [...v, ...pics].slice(0, 4))
    } catch (e) {
      setErr((e as Error).message)
    }
  }
  const read = async () => {
    setBusy(true)
    setErr('')
    setReading(null)
    setDone(null)
    try {
      setReading(await readPlans(plans, views, d.ref))
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const fw = parseFloat(front) >= 4 ? parseFloat(front) : undefined
  const apply = () => {
    if (!reading) return
    const r = designFromReading(reading, d, fw)
    setD((p) => ({ ...r.design, ref: p.ref, createdAt: p.createdAt, name: p.name, aiModelUrl: p.aiModelUrl }))
    setDone(r.notes)
    onApplied?.()
  }

  if (backendEnabled && !user)
    return (
      <div className="space-y-2 border border-white/15 p-4">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">📐 Build from my plans & pictures</div>
        <p className="text-[12px] text-steel-light">Upload your floor plan and outside pictures; the AI builds the editable house with floor plan, inside view and price. This tool is for signed-in clients.</p>
        <Link to="/account" className="btn-gold inline-block">Sign in to use it</Link>
      </div>
    )

  const thumbs = (list: string[], set: (fn: (l: string[]) => string[]) => void, label: string) => (
    <div className="flex flex-wrap gap-1.5">
      {list.map((src, i) => (
        <div key={i} className="relative">
          <img src={src} alt={`${label} ${i + 1}`} className="h-16 w-24 border border-white/15 object-cover" />
          <button className="absolute right-0 top-0 bg-ink/85 px-1.5 text-[12px] text-mist hover:text-red-300" onClick={() => set((l) => l.filter((_, j) => j !== i))} aria-label={`Remove ${label} ${i + 1}`}>×</button>
        </div>
      ))}
    </div>
  )
  const rooms = reading ? cleanRooms(reading, Math.min(3, Math.max(1, Math.round(reading.floors || 1)))) : []
  const size = reading ? readingSize(reading, fw) : null
  const FLOOR = ['Ground floor', 'First floor', 'Second floor']

  return (
    <div className="space-y-3 border border-gold/50 bg-gold/[0.04] p-4">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">📐 Build from my plans & pictures</div>
      <p className="text-[12px] leading-snug text-steel-light">Upload your floor-plan picture and, if you have them, outside views. The AI reads the floors, rooms, size and look, then builds the editable house with floor plan, inside view and price. Curved walls become straight walls.</p>
      <input ref={planInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; add(f, 'plan') }} aria-label="Upload floor-plan pictures" />
      <input ref={viewInput} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; add(f, 'view') }} aria-label="Upload outside views" />
      <div className="space-y-1.5">
        <button className="w-full border border-white/20 px-3 py-1.5 text-left text-[12px] text-mist hover:border-gold/60 disabled:opacity-40" disabled={plans.length >= 3} onClick={() => planInput.current?.click()}>＋ Floor-plan pictures (1–3)</button>
        {thumbs(plans, setPlans, 'Floor plan')}
        <button className="w-full border border-white/20 px-3 py-1.5 text-left text-[12px] text-mist hover:border-gold/60 disabled:opacity-40" disabled={views.length >= 4} onClick={() => viewInput.current?.click()}>＋ Outside views (optional, up to 4)</button>
        {thumbs(views, setViews, 'Outside view')}
      </div>
      <label className="flex items-center gap-2 text-[11.5px] text-steel-light">
        Real front width (optional)
        <input type="number" inputMode="decimal" min={4} max={40} step={0.5} value={front} onChange={(e) => setFront(e.target.value)} className="w-20 border border-white/20 bg-ink px-2 py-1 text-mist" aria-label="Real front width in metres" />
        m
      </label>
      <button className="btn-gold w-full disabled:opacity-40" disabled={!plans.length || busy || !aiModelAvailable} onClick={read}>
        {busy ? 'Reading your pictures… (about 20–60 s)' : '🤖 Read my pictures'}
      </button>
      {!aiModelAvailable && <p className="text-[10.5px] text-steel">Available on the live website once the AI service is connected.</p>}
      {err && <p className="text-[11px] text-red-300">{err}</p>}

      {reading && size && (
        <div className="space-y-2 border border-white/15 bg-ink/60 p-3 text-[11.5px] text-steel-light">
          <div className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-gold">The AI read</div>
          <p>{`${reading.floors} floor${reading.floors > 1 ? 's' : ''} · about ${size.w} × ${size.l} m · ${reading.roof} roof`}</p>
          {Array.from({ length: Math.min(3, Math.max(1, Math.round(reading.floors || 1))) }, (_, f) => (
            <div key={f}>
              <span className="text-mist">{FLOOR[f]}: </span>
              {rooms.filter((r) => r.floor === f).map((r) => `${r.qty > 1 ? `${r.qty} × ` : ''}${roomLabel(r.type as RoomType, lang)}`).join(', ') || '—'}
            </div>
          ))}
          {reading.notes && <p translate="no" className="text-[11px] italic text-steel">{reading.notes}</p>}
          {reading.confidence === 'low' && <p className="text-[11px] text-amber-200">The AI was not sure about this reading. Please check the rooms after applying.</p>}
          <div className="flex gap-2">
            <button className="btn-gold flex-1" onClick={apply}>Apply to the editable house</button>
            <button className="border border-white/20 px-3 text-[11px] text-steel-light hover:text-mist" onClick={() => setReading(null)}>Discard</button>
          </div>
        </div>
      )}
      {done && (
        <div className="space-y-1 text-[11px] text-emerald-200">
          <p>✓ The editable house was rebuilt from your pictures. Open “2D plan” or “Walk inside”, and see the price. Use Undo to go back.</p>
          {done.map((n) => <p key={n} className="text-amber-200">{n}</p>)}
        </div>
      )}
    </div>
  )
}
