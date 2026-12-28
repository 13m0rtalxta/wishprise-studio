import * as THREE from 'three'

export const SLICE_START_ANGLE = 0.16
export const SLICE_END_ANGLE = 0.88
export const SLICE_MID_ANGLE = (SLICE_START_ANGLE + SLICE_END_ANGLE) / 2

export type FootprintKind = 'circle' | 'hexagon' | 'square' | 'pillow' | 'heart'

export interface SlicedTierGeometries {
  fullGeo: THREE.BufferGeometry
  restGeo: THREE.BufferGeometry
  wedgeGeo: THREE.BufferGeometry
  r1: number
  r2: number
}

interface RayHit {
  pos: [number, number]
  edgeIdx: number
  u: number
  r: number
}

export function buildFootprintPoints(kind: FootprintKind, radius: number): [number, number][] {
  if (kind === 'square') {
    const h = radius * 0.84
    return [
      [-h, h],
      [h, h],
      [h, -h],
      [-h, -h],
    ]
  }

  if (kind === 'hexagon') {
    return Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6
      return [Math.sin(a) * radius, Math.cos(a) * radius]
    })
  }

  if (kind === 'pillow') {
    const count = 48
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2
      const sx = Math.sin(a)
      const cz = Math.cos(a)
      const x = Math.sign(sx) * Math.pow(Math.abs(sx), 0.72) * radius * 1.12
      const z = Math.sign(cz) * Math.pow(Math.abs(cz), 0.72) * radius * 0.94
      return [x, z]
    })
  }

  if (kind === 'heart') {
    // Parametric heart in XZ plane, tip toward +Z, cleft toward -Z (oriented for camera)
    const count = 56
    const scale = radius / 15
    return Array.from({ length: count }, (_, i) => {
      const t = (i / count) * Math.PI * 2
      const x = 16 * Math.pow(Math.sin(t), 3) * scale
      const zRaw =
        (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale
      // Flip so the pointed tip faces +Z (front camera side) and cleft faces -Z
      return [x, -zRaw + radius * 0.14]
    })
  }

  const count = 72
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2
    return [Math.sin(a) * radius, Math.cos(a) * radius]
  })
}

function findRayIntersection(loopPts: [number, number][], alpha: number): RayHit {
  const dx = Math.sin(alpha)
  const dz = Math.cos(alpha)
  const n = loopPts.length
  let best: RayHit | null = null

  for (let i = 0; i < n; i++) {
    const [ax, az] = loopPts[i]
    const [bx, bz] = loopPts[(i + 1) % n]
    const ex = bx - ax
    const ez = bz - az
    const denom = -dx * ez + dz * ex
    if (Math.abs(denom) < 1e-8) continue
    const t = (az * ex - ax * ez) / denom
    const u = (dx * az - dz * ax) / denom
    if (t > 1e-5 && u >= -1e-5 && u <= 1 + 1e-5) {
      if (!best || t < best.r) {
        const clampedU = Math.max(0, Math.min(1, u))
        best = {
          pos: [ax + clampedU * ex, az + clampedU * ez],
          edgeIdx: i,
          u: clampedU,
          r: t,
        }
      }
    }
  }

  if (best) return best
  return { pos: [dx, dz], edgeIdx: 0, u: 0, r: 1 }
}

function extrudeXZPolygon(pts: [number, number][], height: number, bevel = 0.012): THREE.BufferGeometry {
  const vecs = pts.map(([px, pz]) => new THREE.Vector2(px, -pz))
  if (THREE.ShapeUtils.isClockWise(vecs)) {
    vecs.reverse()
  }
  const shape = new THREE.Shape(vecs)
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelSegments: bevel > 0 ? 2 : 0,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  })
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  return geo
}

export function sliceFootprint(
  kind: FootprintKind,
  radius: number,
  height: number,
  alpha1 = SLICE_START_ANGLE,
  alpha2 = SLICE_END_ANGLE,
  bevel = 0.014
): SlicedTierGeometries {
  const loop = buildFootprintPoints(kind, radius)
  const n = loop.length
  const h1 = findRayIntersection(loop, alpha1)
  const h2 = findRayIntersection(loop, alpha2)

  // Build wedge [0 -> h1 -> perimeter(h1..h2) -> h2]
  const wedgePts: [number, number][] = [[0, 0], h1.pos]
  if (h1.edgeIdx === h2.edgeIdx && h2.u >= h1.u) {
    wedgePts.push(h2.pos)
  } else {
    let idx = (h1.edgeIdx + 1) % n
    let guard = 0
    while (idx !== (h2.edgeIdx + 1) % n && guard < n + 2) {
      wedgePts.push(loop[idx])
      idx = (idx + 1) % n
      guard++
    }
    wedgePts.push(h2.pos)
  }

  // Build main cake remainder [0 -> h2 -> perimeter(h2..h1) -> h1]
  const restPts: [number, number][] = [[0, 0], h2.pos]
  if (h1.edgeIdx === h2.edgeIdx && h2.u >= h1.u) {
    for (let step = 1; step <= n; step++) {
      restPts.push(loop[(h2.edgeIdx + step) % n])
    }
    restPts.push(h1.pos)
  } else {
    let idx = (h2.edgeIdx + 1) % n
    let guard = 0
    while (idx !== (h1.edgeIdx + 1) % n && guard < n + 2) {
      restPts.push(loop[idx])
      idx = (idx + 1) % n
      guard++
    }
    restPts.push(h1.pos)
  }

  return {
    fullGeo: extrudeXZPolygon(loop, height, bevel),
    restGeo: extrudeXZPolygon(restPts, height, bevel),
    wedgeGeo: extrudeXZPolygon(wedgePts, height, bevel),
    r1: h1.r,
    r2: h2.r,
  }
}

export function createCrossSectionTexture(
  baseColor: string,
  icingColor: string,
  accentColor: string
): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  // Subtle sponge base fill
  ctx.fillStyle = baseColor
  ctx.fillRect(0, 0, size, size)

  // Slight warm gradient shading across sponge depth
  const depthGrad = ctx.createLinearGradient(0, 0, size, 0)
  depthGrad.addColorStop(0, 'rgba(0,0,0,0.08)')
  depthGrad.addColorStop(0.5, 'rgba(255,255,255,0.04)')
  depthGrad.addColorStop(1, 'rgba(0,0,0,0.12)')
  ctx.fillStyle = depthGrad
  ctx.fillRect(0, 0, size, size)

  // Deterministic airy crumb pores for real baked texture
  for (let i = 0; i < 620; i++) {
    const px = ((i * 73 + 19) % 251) + ((i % 7) - 3) * 0.4
    const py = 36 + ((i * 137 + 41) % 208)
    const rad = 0.9 + (i % 4) * 0.55
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(65,28,12,0.17)'
    ctx.beginPath()
    ctx.arc(px, py, rad, 0, Math.PI * 2)
    ctx.fill()
  }

  // Middle creamy buttercream + jam filling ribbon (44% - 57% height)
  ctx.fillStyle = icingColor
  ctx.fillRect(0, size * 0.44, size, size * 0.12)
  ctx.fillStyle = accentColor
  ctx.globalAlpha = 0.72
  ctx.fillRect(0, size * 0.495, size, size * 0.032)
  ctx.globalAlpha = 1

  // Thin secondary cream pocket near bottom (82% - 87%)
  ctx.fillStyle = icingColor
  ctx.globalAlpha = 0.65
  ctx.fillRect(0, size * 0.81, size, size * 0.055)
  ctx.globalAlpha = 1

  // Thick glossy frosting coat along top & outer edge
  ctx.fillStyle = icingColor
  ctx.fillRect(0, 0, size, size * 0.16)
  ctx.fillRect(size * 0.92, 0, size * 0.08, size)

  // Soft wavy cream edge where frosting meets sponge
  ctx.fillStyle = icingColor
  for (let x = 0; x <= size; x += 16) {
    ctx.beginPath()
    ctx.arc(x, size * 0.16, 6, 0, Math.PI)
    ctx.fill()
  }

  // Subtle knife slice highlight streaks
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1.5
  for (let y = 40; y < size - 20; y += 28) {
    ctx.beginPath()
    ctx.moveTo(8, y)
    ctx.lineTo(size - 10, y + 6)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function isAngleInSlice(angle: number, padding = 0.08): boolean {
  const norm = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  return norm >= SLICE_START_ANGLE - padding && norm <= SLICE_END_ANGLE + padding
}
