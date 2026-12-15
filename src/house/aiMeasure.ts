import { Vector3, type Mesh } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/**
 * Measures an AI model made from a photo (GLB). Its units are not real metres, so the
 * result is in model units; the caller scales it with one real dimension (the front width).
 *  - height: ground to the highest point
 *  - width / depth: walls only — taken from a band between 10 % and 40 % of the height,
 *    so a ground slab, the lawn or a roof overhang do not make the house look bigger.
 * Axes: the photo looks along −Z, so width = X and depth = Z (y is up).
 */
export interface AiMeasure {
  width: number
  depth: number
  height: number
}

export async function measureAiModel(url: string): Promise<AiMeasure> {
  const gltf = await new GLTFLoader().loadAsync(url)
  gltf.scene.updateMatrixWorld(true)
  const pts: number[] = [] // x, y, z triplets (sampled)
  const v = new Vector3()
  gltf.scene.traverse((o) => {
    const m = o as Mesh
    if (!m.isMesh) return
    const pos = m.geometry.getAttribute('position')
    if (!pos) return
    const step = Math.max(1, Math.floor(pos.count / 200_000)) // enough points, quick on phones
    for (let i = 0; i < pos.count; i += step) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld)
      pts.push(v.x, v.y, v.z)
    }
  })
  if (!pts.length) throw new Error('The AI model is empty.')
  let y0 = Infinity
  let y1 = -Infinity
  for (let i = 1; i < pts.length; i += 3) {
    y0 = Math.min(y0, pts[i])
    y1 = Math.max(y1, pts[i])
  }
  const H = y1 - y0
  const lo = y0 + H * 0.1
  const hi = y0 + H * 0.4
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
  for (let i = 0; i < pts.length; i += 3) {
    const y = pts[i + 1]
    if (y < lo || y > hi) continue
    x0 = Math.min(x0, pts[i]); x1 = Math.max(x1, pts[i])
    z0 = Math.min(z0, pts[i + 2]); z1 = Math.max(z1, pts[i + 2])
  }
  if (!isFinite(x0)) throw new Error('Could not measure the AI model.')
  return { width: x1 - x0, depth: z1 - z0, height: H }
}

/** Real size from the measured model and the real front width the customer typed. */
export function realSize(m: AiMeasure, frontWidth: number) {
  const k = frontWidth / m.width
  const depth = m.depth * k
  const height = m.height * k
  // floor-to-floor about 3.2 m; a pitched roof adds 1.5–3 m on top
  const floors = (height < 5.2 ? 1 : height < 8.6 ? 2 : 3) as 1 | 2 | 3
  return { width: frontWidth, depth, height, floors }
}
