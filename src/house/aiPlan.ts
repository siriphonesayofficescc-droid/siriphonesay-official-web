import { roomSpecs } from './catalog'
import { defaultFacade } from './defaults'
import { designFromPrompt } from './generate'
import { generateLayout, hasErrors } from './layout'
import type { Design, RoofType, RoomRequest, RoomType } from './types'

/**
 * "Read my plans & pictures": the AI (fal.ai vision model, Edge Function action 'read') reads the
 * customer's floor-plan and outside pictures and returns this reading. `designFromReading` turns it
 * into an editable house — rooms per floor, size, roof, colours — so the floor plan, the inside view
 * and the price follow. The editable house has straight walls, so curved designs become rectangles.
 */
export interface PlanReading {
  floors: number
  building_width_m: number
  building_depth_m: number
  rooms: { floor: number; type: string; qty: number; name?: string }[]
  roof: string
  roof_terrace?: boolean
  balcony?: boolean
  pool?: boolean
  garden?: boolean
  parking_cars?: number
  wall_color?: string
  feature_material?: string
  glass?: string
  finish?: string
  style?: string
  notes?: string
  confidence?: string
}

const TYPES = new Set(roomSpecs.map((r) => r.type))
const WALL: Record<string, string> = { white: '#FAFAF7', 'off-white': '#EEECE7', beige: '#E4D6BF', 'light-grey': '#D9D6CF', grey: '#9C9C98', 'dark-grey': '#3E4246', black: '#232427' }
const half = (x: number) => Math.round(x * 2) / 2
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/** rooms the editable house can build, one entry per type and floor */
export function cleanRooms(r: PlanReading, floors: number): RoomRequest[] {
  const out: RoomRequest[] = []
  for (const x of r.rooms ?? []) {
    const type = x.type as RoomType
    if (!TYPES.has(type) || type === 'hall') continue
    const floor = type === 'garage' ? 0 : clamp(Math.round(x.floor ?? 0), 0, floors - 1)
    const qty = clamp(Math.round(x.qty ?? 1), 1, 6)
    const same = out.find((o) => o.type === type && o.floor === floor)
    if (same) same.qty = Math.min(6, same.qty + qty)
    else out.push({ type, floor, qty })
  }
  // every house needs these on the ground floor
  for (const t of ['living', 'kitchen'] as RoomType[]) if (!out.some((o) => o.type === t)) out.push({ type: t, floor: 0, qty: 1 })
  return out
}

export function readingSize(r: PlanReading, frontWidth?: number) {
  let w = Number(r.building_width_m) || 12
  let l = Number(r.building_depth_m) || 14
  if (frontWidth && frontWidth >= 4) {
    l *= frontWidth / w
    w = frontWidth
  }
  return { w: half(clamp(w, 5, 30)), l: half(clamp(l, 6, 40)) }
}

export function designFromReading(r: PlanReading, base: Design, frontWidth?: number): { design: Design; notes: string[] } {
  const floors = clamp(Math.round(r.floors || 1), 1, 3) as 1 | 2 | 3
  const rooms = cleanRooms(r, floors)
  const size = readingSize(r, frontWidth)
  const count = (t: RoomType[]) => rooms.filter((x) => t.includes(x.type)).reduce((s, x) => s + x.qty, 0)
  const beds = Math.max(1, count(['master_bed', 'bed', 'guest_bed', 'kids_bed']))
  const baths = Math.max(1, count(['master_bath', 'bath', 'guest_bath']))
  const roof = (['flat', 'gable', 'hip', 'shed'].includes(r.roof) ? r.roof : 'flat') as RoofType
  const parking = clamp(Math.round(r.parking_cars ?? 0), 0, 4)
  // the prompt engine gives a working land, parking, look and finish; the reading then sets the exact rooms
  const text = [
    `${floors} storey house ${size.w} x ${size.l} m`,
    `${beds} bedrooms`,
    `${baths} bathrooms`,
    parking ? `${parking} car parking` : '',
    r.pool ? 'pool' : '',
    r.garden ? 'garden' : '',
    r.balcony ? 'balcony' : 'no balcony',
    `${roof} roof`,
    r.roof_terrace && roof === 'flat' ? 'roof terrace' : '',
    r.finish === 'luxury' || r.finish === 'premium' ? r.finish : '',
    r.style ?? '',
  ].filter(Boolean).join(', ')
  let d = designFromPrompt(text, base).design
  d = { ...d, floors, rooms, building: size, roomOverrides: {}, furniture: d.furniture.filter((x) => !x.auto) }
  const ext = { ...d.exterior }
  if (r.wall_color && WALL[r.wall_color]) Object.assign(ext, { wall: 'paint', wallColor: WALL[r.wall_color] })
  const fm = r.feature_material
  if (fm === 'none') Object.assign(ext, { accent: 'paint', accentColor: '' })
  else if (fm === 'dark') Object.assign(ext, { accent: 'paint', accentColor: '#2B2C2F' })
  else if (fm && ['wood', 'stone', 'concrete', 'brick'].includes(fm)) Object.assign(ext, { accent: fm, accentColor: '' })
  d = { ...d, exterior: ext }
  const glass = (['normal', 'wide', 'wall'].includes(r.glass ?? '') ? r.glass : 'normal') as 'normal' | 'wide' | 'wall'
  d = { ...d, facade: { ...(d.facade ?? defaultFacade()), glass, glassFloors: 'all', glassSides: 'both' } }

  // make it buildable: more land first, then a little more building, keeping the read size where possible
  const notes: string[] = []
  for (let k = 0; k < 16; k++) {
    const errs = generateLayout(d).issues.filter((i) => i.level === 'error').map((i) => i.message)
    if (!errs.length) break
    if (errs.some((m) => /parking|wider than|longer than|land|pool/i.test(m))) {
      d = { ...d, land: { w: Math.max(d.land.w, d.building.w + 4), l: d.land.l + 2 } }
      continue
    }
    const nb = { w: Math.min(30, d.building.w + 0.5), l: Math.min(40, d.building.l + 1) }
    if (nb.w === d.building.w && nb.l === d.building.l) break
    d = { ...d, building: nb, land: { w: Math.max(d.land.w, nb.w + 4), l: Math.max(d.land.l, nb.l + 12) } }
  }
  if (d.building.w !== size.w || d.building.l !== size.l) notes.push(`The building was enlarged to ${d.building.w} × ${d.building.l} m so that all rooms fit.`)
  // the floor-plan variant with the fewest warnings
  let best = d
  let score = Infinity
  for (let s = 0; s < 6; s++) {
    const cand = { ...d, planSeed: 1 + s * 997, stair: (s % 2 ? 'left' : 'right') as Design['stair'] }
    const L = generateLayout(cand)
    const sc = (hasErrors(L) ? 1000 : 0) + L.issues.length * 10
    if (sc < score) {
      score = sc
      best = cand
    }
  }
  if (hasErrors(generateLayout(best))) notes.push('Some rooms still do not fit — remove a room or make the building bigger in steps 3–5.')
  return { design: { ...best, name: base.name }, notes }
}
