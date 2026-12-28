import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CAKE_FLAVOR_META } from '../../constants/cake'
import { CakeFlavor, CakeStyle } from '../../types/surprise'
import {
  FootprintKind,
  SLICE_END_ANGLE,
  SLICE_MID_ANGLE,
  SLICE_START_ANGLE,
  SlicedTierGeometries,
  createCrossSectionTexture,
  isAngleInSlice,
  sliceFootprint,
} from './cakeGeometry'

interface Cake3DProps {
  flavor: CakeFlavor
  style: CakeStyle
  candles: number
  candlesLit: boolean
  isCut: boolean
  cutState?: 'idle' | 'cutting' | 'cut'
  showKnife?: boolean
  showTable?: boolean
  onCut?: () => void
  receiverName?: string
  blowing?: boolean
}

interface TierSpec {
  kind: FootprintKind
  radius: number
  height: number
  yBottom: number
}

function getTierSpecs(style: CakeStyle): TierSpec[] {
  switch (style) {
    case 'heart':
      return [{ kind: 'heart', radius: 1.15, height: 0.72, yBottom: 0 }]
    case 'modern':
    case 'tiered_square':
      return [
        { kind: 'square', radius: 1.24, height: 0.62, yBottom: 0 },
        { kind: 'square', radius: 0.84, height: 0.48, yBottom: 0.62 },
      ]
    case 'hexagon':
      return [
        { kind: 'hexagon', radius: 1.22, height: 0.62, yBottom: 0 },
        { kind: 'hexagon', radius: 0.82, height: 0.48, yBottom: 0.62 },
      ]
    case 'pillow':
      return [
        { kind: 'pillow', radius: 1.18, height: 0.54, yBottom: 0 },
        { kind: 'pillow', radius: 0.8, height: 0.42, yBottom: 0.54 },
      ]
    case 'classic':
      return [
        { kind: 'circle', radius: 1.2, height: 0.62, yBottom: 0 },
        { kind: 'circle', radius: 0.84, height: 0.5, yBottom: 0.62 },
      ]
    case 'grand':
      return [
        { kind: 'circle', radius: 1.2, height: 0.58, yBottom: 0 },
        { kind: 'circle', radius: 0.86, height: 0.48, yBottom: 0.58 },
        { kind: 'circle', radius: 0.56, height: 0.42, yBottom: 1.06 },
      ]
    case 'tower':
      return [
        { kind: 'circle', radius: 1.2, height: 0.5, yBottom: 0 },
        { kind: 'circle', radius: 0.9, height: 0.44, yBottom: 0.5 },
        { kind: 'circle', radius: 0.64, height: 0.38, yBottom: 0.94 },
        { kind: 'circle', radius: 0.42, height: 0.32, yBottom: 1.32 },
      ]
    default:
      return []
  }
}

function getTopSurfaceY(style: CakeStyle): number {
  if (style === 'grand') return 1.54
  if (style === 'tower') return 1.7
  if (style === 'sphere') return 1.54
  if (style === 'bundt') return 0.7
  if (style === 'heart') return 0.78
  if (style === 'pillow') return 1.02
  return 1.16
}

function CandleMesh({
  position,
  lit,
  blowing,
  index,
}: {
  position: [number, number, number]
  lit: boolean
  blowing?: boolean
  index: number
}) {
  const flameRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + index * 1.3
    if (flameRef.current && lit) {
      const wobble = blowing ? 0.35 : 0.08
      flameRef.current.scale.y = 1 + Math.sin(t * 14) * 0.14
      flameRef.current.scale.x = 1 + Math.cos(t * 11) * 0.08
      flameRef.current.rotation.z = Math.sin(t * 18) * wobble + (blowing ? 0.45 : 0)
    }
    if (lightRef.current && lit) {
      lightRef.current.intensity = 1.2 + Math.sin(t * 16) * 0.25
    }
  })

  const stripeColors = ['#f472b6', '#38bdf8', '#fbbf24', '#a855f7', '#34d399']
  const color = stripeColors[index % stripeColors.length]

  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.042, 0.042, 0.44, 12]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.07, 6]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
      {lit && (
        <group position={[0, 0.55, 0]}>
          <mesh ref={flameRef}>
            <coneGeometry args={[0.05, 0.15, 12]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh scale={0.55} position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight ref={lightRef} color="#fb923c" intensity={1.3} distance={2.5} />
        </group>
      )}
    </group>
  )
}

function CutWallPlane({
  angle,
  radius,
  height,
  yBottom,
  nudgeSign,
  texture,
}: {
  angle: number
  radius: number
  height: number
  yBottom: number
  nudgeSign: 1 | -1
  texture: THREE.CanvasTexture
}) {
  const sinA = Math.sin(angle)
  const cosA = Math.cos(angle)
  const nx = Math.cos(angle) * 0.004 * nudgeSign
  const nz = -Math.sin(angle) * 0.004 * nudgeSign

  return (
    <mesh
      position={[(radius * 0.5) * sinA + nx, yBottom + height * 0.5, (radius * 0.5) * cosA + nz]}
      rotation={[0, angle - Math.PI / 2, 0]}
    >
      <planeGeometry args={[radius, height]} />
      <meshStandardMaterial
        map={texture}
        roughness={0.62}
        side={THREE.DoubleSide}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  )
}

function PartyTableEnvironment({ receiverName }: { receiverName?: string }) {
  const bannerTex = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.fillStyle = '#090612'
    ctx.fillRect(0, 0, 512, 160)
    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 6
    ctx.strokeRect(10, 10, 492, 140)
    ctx.strokeStyle = '#fde68a'
    ctx.setLineDash([6, 8])
    ctx.lineWidth = 3
    ctx.strokeRect(20, 20, 472, 120)
    ctx.setLineDash([])
    ctx.fillStyle = '#fde68a'
    ctx.font = 'italic bold 26px Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('✦ Happy Birthday ✦', 256, 68)
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 34px Inter, sans-serif'
    ctx.fillText((receiverName || 'YOU!').toUpperCase().slice(0, 18), 256, 118)
    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true
    return tex
  }, [receiverName])

  return (
    <group>
      <mesh receiveShadow position={[0, -0.72, 0]}>
        <boxGeometry args={[6.4, 0.16, 3.6]} />
        <meshStandardMaterial color="#3b1d0e" roughness={0.6} metalness={0.1} />
      </mesh>
      {[
        [-2.7, -1.35, -1.4],
        [2.7, -1.35, -1.4],
        [-2.7, -1.35, 1.4],
        [2.7, -1.35, 1.4],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.07, 0.06, 1.2, 10]} />
          <meshStandardMaterial color="#271208" roughness={0.7} />
        </mesh>
      ))}
      {bannerTex && (
        <mesh position={[0, 1.85, -1.75]}>
          <planeGeometry args={[2.8, 0.88]} />
          <meshBasicMaterial map={bannerTex} />
        </mesh>
      )}
      <group position={[2.05, -0.38, 0.25]} rotation={[0, -0.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.52, 0.62]} />
          <meshStandardMaterial color="#db2777" roughness={0.35} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.65, 0.54, 0.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.12, 0.54, 0.65]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
      </group>
      <group position={[2.55, -0.52, 0.6]} rotation={[0, 0.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.26, 0.42]} />
          <meshStandardMaterial color="#15803d" roughness={0.4} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.44, 0.28, 0.08]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>
      </group>
      {[
        { pos: [-2.35, 1.55, -1.2], color: '#0ea5e9' },
        { pos: [-2.05, 1.15, -0.9], color: '#ec4899' },
        { pos: [2.05, 1.15, -0.9], color: '#7e22ce' },
        { pos: [2.35, 1.58, -1.2], color: '#d97706' },
      ].map((b, i) => (
        <group key={i} position={b.pos as [number, number, number]}>
          <mesh scale={[0.92, 1.15, 0.92]}>
            <sphereGeometry args={[0.32, 18, 18]} />
            <meshPhysicalMaterial color={b.color} roughness={0.2} clearcoat={0.8} />
          </mesh>
          <mesh position={[0, -1.05, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 1.7, 6]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function FrostingCrumbBurst({ active }: { active: boolean }) {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const timerRef = useRef(0)

  const crumbs = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = SLICE_START_ANGLE + (i / 13) * (SLICE_END_ANGLE - SLICE_START_ANGLE)
        const r = 0.45 + (i % 4) * 0.18
        return {
          baseX: Math.sin(a) * r,
          baseZ: Math.cos(a) * r,
          vx: Math.sin(a) * (0.4 + (i % 3) * 0.25) + ((i % 2) * 2 - 1) * 0.15,
          vy: 0.75 + (i % 4) * 0.22,
          vz: Math.cos(a) * (0.4 + (i % 3) * 0.25),
          color: i % 2 === 0 ? '#fde68a' : '#f9a8d4',
        }
      }),
    []
  )

  useEffect(() => {
    if (active) timerRef.current = 0
  }, [active])

  useFrame((_, delta) => {
    if (!active) return
    timerRef.current = Math.min(timerRef.current + delta, 1.6)
    const t = timerRef.current
    crumbs.forEach((c, i) => {
      const m = refs.current[i]
      if (!m) return
      m.position.x = c.baseX + c.vx * t * 0.65
      m.position.y = Math.max(-0.08, 0.95 + c.vy * t - 1.75 * t * t)
      m.position.z = c.baseZ + c.vz * t * 0.65
      const fade = Math.max(0, 1 - t / 1.35)
      m.scale.setScalar(fade)
    })
  })

  if (!active) return null

  return (
    <group>
      {crumbs.map((c, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          position={[c.baseX, 0.95, c.baseZ]}
        >
          <dodecahedronGeometry args={[0.032, 0]} />
          <meshStandardMaterial color={c.color} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function CakeBody({
  flavor,
  style,
  candles,
  candlesLit,
  isCut,
  cutState,
  showKnife,
  showTable,
  onCut,
  receiverName,
  blowing,
}: Cake3DProps) {
  const effectiveCutState = cutState ?? (isCut ? 'cut' : 'idle')
  const showCutGap = effectiveCutState !== 'idle'
  const groupRef = useRef<THREE.Group>(null)
  const sliceRef = useRef<THREE.Group>(null)
  const knifeRef = useRef<THREE.Group>(null)
  const plateRef = useRef<THREE.Group>(null)
  const animProgressRef = useRef(effectiveCutState === 'cut' ? 1 : 0)

  const meta = CAKE_FLAVOR_META[flavor]
  const tiers = useMemo(() => getTierSpecs(style), [style])
  const topY = useMemo(() => getTopSurfaceY(style), [style])

  const crossSectionTex = useMemo(
    () => createCrossSectionTexture(meta.baseColor, meta.icingColor, meta.accentColor),
    [meta.baseColor, meta.icingColor, meta.accentColor]
  )

  useEffect(() => {
    return () => {
      crossSectionTex.dispose()
    }
  }, [crossSectionTex])

  // Build sliced sponge + top frosting glaze geometries per tier
  const tierGeos = useMemo(() => {
    return tiers.map((tier) => ({
      tier,
      sponge: sliceFootprint(tier.kind, tier.radius, tier.height - 0.06, SLICE_START_ANGLE, SLICE_END_ANGLE, 0.012),
      icing: sliceFootprint(tier.kind, tier.radius * 1.03, 0.085, SLICE_START_ANGLE, SLICE_END_ANGLE, 0.018),
    }))
  }, [tiers])

  // Clean up ExtrudeGeometries on style switch
  useEffect(() => {
    return () => {
      tierGeos.forEach(({ sponge, icing }) => {
        sponge.fullGeo.dispose()
        sponge.restGeo.dispose()
        sponge.wedgeGeo.dispose()
        icing.fullGeo.dispose()
        icing.restGeo.dispose()
        icing.wedgeGeo.dispose()
      })
    }
  }, [tierGeos])

  // Bundt partial LatheGeometry (main + wedge)
  const bundtGeos = useMemo(() => {
    if (style !== 'bundt') return null
    const pts: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2
      pts.push(new THREE.Vector2(0.76 + Math.cos(a) * 0.36, 0.36 + Math.sin(a) * 0.34))
    }
    const wedgeLen = SLICE_END_ANGLE - SLICE_START_ANGLE
    return {
      full: new THREE.LatheGeometry(pts, 48, 0, Math.PI * 2),
      rest: new THREE.LatheGeometry(pts, 40, SLICE_END_ANGLE, Math.PI * 2 - wedgeLen),
      wedge: new THREE.LatheGeometry(pts, 12, SLICE_START_ANGLE, wedgeLen),
    }
  }, [style])

  // Sphere dome partial SphereGeometry (main + wedge)
  const sphereGeos = useMemo(() => {
    if (style !== 'sphere') return null
    const wedgeLen = SLICE_END_ANGLE - SLICE_START_ANGLE
    const phiOffset = Math.PI / 2
    return {
      full: new THREE.SphereGeometry(0.92, 40, 28, 0, Math.PI * 2),
      rest: new THREE.SphereGeometry(0.92, 36, 28, phiOffset + SLICE_END_ANGLE, Math.PI * 2 - wedgeLen),
      wedge: new THREE.SphereGeometry(0.92, 14, 28, phiOffset + SLICE_START_ANGLE, wedgeLen),
    }
  }, [style])

  // Spherized semicircle cross-section UVs for sphere cut walls
  const halfDiskGeo = useMemo(() => {
    const g = new THREE.CircleGeometry(0.91, 28, -Math.PI / 2, Math.PI)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      uv.setXY(i, x / 0.91, (y + 0.91) / 1.82)
    }
    uv.needsUpdate = true
    return g
  }, [])

  // Position candles safely along the uncut arc so no candle gets chopped
  const candlePositions = useMemo(() => {
    const count = Math.max(1, Math.min(12, candles))
    const radius =
      style === 'grand' ? 0.34 : style === 'tower' ? 0.25 : style === 'bundt' ? 0.76 : 0.48
    if (count === 1 && style !== 'bundt') {
      return [[0, topY, 0] as [number, number, number]]
    }
    const safeStart = SLICE_END_ANGLE + 0.28
    const safeSpan = Math.PI * 2 - (SLICE_END_ANGLE - SLICE_START_ANGLE) - 0.56
    return Array.from({ length: count }, (_, i) => {
      const frac = count === 1 ? 0.5 : i / (count - 1)
      const a = safeStart + frac * safeSpan
      return [Math.sin(a) * radius, topY, Math.cos(a) * radius] as [number, number, number]
    })
  }, [candles, style, topY])

  // Perimeter buttercream piping pearls + top sprinkles split by uncut vs wedge
  const { restPearls, wedgePearls } = useMemo(() => {
    const colors = ['#f472b6', '#38bdf8', '#fbbf24', '#a855f7', '#34d399']
    const baseRadius = style === 'bundt' ? 1.05 : style === 'sphere' ? 0.88 : tiers[0]?.radius ?? 1.18
    const pearlY = style === 'bundt' ? 0.64 : style === 'sphere' ? 0.58 : (tiers[0]?.height ?? 0.6) + 0.02
    const rest: { pos: [number, number, number]; color: string }[] = []
    const wedge: { pos: [number, number, number]; color: string }[] = []

    const total = 24
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2
      const r = baseRadius * (style === 'modern' || style === 'tiered_square' ? 0.78 : 0.92)
      const item = {
        pos: [Math.sin(a) * r, pearlY, Math.cos(a) * r] as [number, number, number],
        color: colors[i % colors.length],
      }
      if (isAngleInSlice(a, 0.02)) wedge.push(item)
      else rest.push(item)
    }
    return { restPearls: rest, wedgePearls: wedge }
  }, [style, tiers])

  useEffect(() => {
    if (effectiveCutState === 'idle') animProgressRef.current = 0
  }, [effectiveCutState])

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    if (groupRef.current) {
      const swayAmp = effectiveCutState === 'idle' ? 0.24 : 0.08
      groupRef.current.rotation.y = Math.sin(t * 0.28) * swayAmp - (showCutGap ? 0.16 : 0)
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, showCutGap ? -0.22 : 0, 0.08)
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, showCutGap ? -0.22 : 0, 0.08)
    }

    if (effectiveCutState === 'cutting') {
      animProgressRef.current = Math.min(1, animProgressRef.current + delta / 1.25)
    } else if (effectiveCutState === 'cut') {
      animProgressRef.current = THREE.MathUtils.lerp(animProgressRef.current, 1, 0.12)
    } else {
      animProgressRef.current = 0
    }

    const p = animProgressRef.current

    // Slide the cut wedge along the bisector onto the porcelain side plate during p in [0.70 .. 1.0]
    if (sliceRef.current) {
      const slideU = p <= 0.7 ? 0 : Math.min(1, (p - 0.7) / 0.3)
      const easeOut = 1 - Math.pow(1 - slideU, 3)
      const slideDist = easeOut * 1.22
      const hopY = slideU < 0.85 ? Math.sin((slideU / 0.85) * Math.PI) * 0.22 : -0.02
      sliceRef.current.position.set(
        Math.sin(SLICE_MID_ANGLE) * slideDist,
        hopY,
        Math.cos(SLICE_MID_ANGLE) * slideDist
      )
    }

    // Porcelain side plate slides/fades up right as the wedge arrives
    if (plateRef.current) {
      const plateU = p <= 0.65 ? 0 : Math.min(1, (p - 0.65) / 0.25)
      const s = 0.001 + plateU * 0.999
      plateRef.current.scale.setScalar(s)
    }

    // Knife choreography:
    // p [0.00 .. 0.34]: plunge cut #1 along SLICE_START_ANGLE
    // p [0.34 .. 0.48]: lift & swing to SLICE_END_ANGLE
    // p [0.48 .. 0.72]: plunge cut #2 along SLICE_END_ANGLE
    // p [0.72 .. 1.00]: lift & rest beside the cake plate
    if (knifeRef.current && showKnife) {
      if (effectiveCutState === 'idle') {
        const hoverR = 0.82
        knifeRef.current.position.set(
          Math.sin(SLICE_START_ANGLE) * hoverR,
          topY + 0.55 + Math.sin(t * 3) * 0.08,
          Math.cos(SLICE_START_ANGLE) * hoverR
        )
        knifeRef.current.rotation.set(0.32, SLICE_START_ANGLE, 0)
      } else if (p < 0.34) {
        const u = p / 0.34
        const cutY = THREE.MathUtils.lerp(topY + 0.5, 0.22, Math.sin(u * (Math.PI / 2)))
        const r = 0.68
        knifeRef.current.position.set(Math.sin(SLICE_START_ANGLE) * r, cutY, Math.cos(SLICE_START_ANGLE) * r)
        knifeRef.current.rotation.set(0.25 * (1 - u), SLICE_START_ANGLE, 0)
      } else if (p < 0.48) {
        const u = (p - 0.34) / 0.14
        const ang = THREE.MathUtils.lerp(SLICE_START_ANGLE, SLICE_END_ANGLE, u)
        const liftY = THREE.MathUtils.lerp(0.22, topY + 0.48, Math.sin(u * (Math.PI / 2)))
        knifeRef.current.position.set(Math.sin(ang) * 0.72, liftY, Math.cos(ang) * 0.72)
        knifeRef.current.rotation.set(0.3 * u, ang, 0)
      } else if (p < 0.72) {
        const u = (p - 0.48) / 0.24
        const cutY = THREE.MathUtils.lerp(topY + 0.48, 0.22, Math.sin(u * (Math.PI / 2)))
        const r = 0.68
        knifeRef.current.position.set(Math.sin(SLICE_END_ANGLE) * r, cutY, Math.cos(SLICE_END_ANGLE) * r)
        knifeRef.current.rotation.set(0.25 * (1 - u), SLICE_END_ANGLE, 0)
      } else {
        const u = Math.min(1, (p - 0.72) / 0.28)
        const restX = Math.sin(SLICE_END_ANGLE + 0.38) * 1.55
        const restZ = Math.cos(SLICE_END_ANGLE + 0.38) * 1.55
        knifeRef.current.position.set(
          THREE.MathUtils.lerp(Math.sin(SLICE_END_ANGLE) * 0.68, restX, u),
          THREE.MathUtils.lerp(0.45, -0.05, u),
          THREE.MathUtils.lerp(Math.cos(SLICE_END_ANGLE) * 0.68, restZ, u)
        )
        knifeRef.current.rotation.set(0, THREE.MathUtils.lerp(SLICE_END_ANGLE, SLICE_END_ANGLE + 0.4, u), 0.12 * u)
      }
    }
  })

  const renderTierParts = (
    part: 'full' | 'rest' | 'wedge',
    entry: { tier: TierSpec; sponge: SlicedTierGeometries; icing: SlicedTierGeometries },
    idx: number
  ) => {
    const { tier, sponge, icing } = entry
    const spongeGeo = part === 'full' ? sponge.fullGeo : part === 'rest' ? sponge.restGeo : sponge.wedgeGeo
    const icingGeo = part === 'full' ? icing.fullGeo : part === 'rest' ? icing.restGeo : icing.wedgeGeo
    const nudgeSign: 1 | -1 = part === 'rest' ? 1 : -1

    return (
      <group key={`${part}-${idx}`}>
        <mesh castShadow receiveShadow position={[0, tier.yBottom, 0]} geometry={spongeGeo}>
          <meshStandardMaterial color={meta.baseColor} roughness={0.44} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, tier.yBottom + tier.height - 0.05, 0]} geometry={icingGeo}>
          <meshPhysicalMaterial color={meta.icingColor} roughness={0.22} clearcoat={0.55} />
        </mesh>

        {/* Cross-section interior walls on both cut planes */}
        {part !== 'full' && (
          <>
            <CutWallPlane
              angle={SLICE_START_ANGLE}
              radius={tier.radius}
              height={tier.height + 0.025}
              yBottom={tier.yBottom}
              nudgeSign={nudgeSign}
              texture={crossSectionTex}
            />
            <CutWallPlane
              angle={SLICE_END_ANGLE}
              radius={tier.radius}
              height={tier.height + 0.025}
              yBottom={tier.yBottom}
              nudgeSign={part === 'rest' ? -1 : 1}
              texture={crossSectionTex}
            />
          </>
        )}
      </group>
    )
  }

  return (
    <group ref={groupRef} position={[0, -0.42, 0]}>
      {/* Main Cake Pedestal Stand */}
      <mesh receiveShadow position={[0, -0.17, 0]}>
        <cylinderGeometry args={[1.42, 1.5, 0.1, 48]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.68} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.46, 0]}>
        <cylinderGeometry args={[0.28, 0.58, 0.48, 32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.28} />
      </mesh>

      {/* Porcelain Side Plate that catches the served slice */}
      {showCutGap && (
        <group
          ref={plateRef}
          position={[Math.sin(SLICE_MID_ANGLE) * 1.82, -0.13, Math.cos(SLICE_MID_ANGLE) * 1.82]}
          scale={effectiveCutState === 'cut' ? 1 : 0.001}
        >
          <mesh receiveShadow>
            <cylinderGeometry args={[0.82, 0.66, 0.06, 36]} />
            <meshPhysicalMaterial color="#f8fafc" roughness={0.18} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.78, 0.015, 8, 36]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.2} />
          </mesh>
        </group>
      )}

      {/* === STACKED POLYGON / CIRCLE / HEART CAKE STYLES === */}
      {tierGeos.length > 0 && (
        <>
          {!showCutGap ? (
            <group>
              {tierGeos.map((entry, idx) => renderTierParts('full', entry, idx))}
              {[...restPearls, ...wedgePearls].map((s, idx) => (
                <mesh key={idx} position={s.pos}>
                  <sphereGeometry args={[0.042, 8, 8]} />
                  <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.25} />
                </mesh>
              ))}
            </group>
          ) : (
            <>
              <group>
                {tierGeos.map((entry, idx) => renderTierParts('rest', entry, idx))}
                {restPearls.map((s, idx) => (
                  <mesh key={idx} position={s.pos}>
                    <sphereGeometry args={[0.042, 8, 8]} />
                    <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.25} />
                  </mesh>
                ))}
              </group>
              <group ref={sliceRef}>
                {tierGeos.map((entry, idx) => renderTierParts('wedge', entry, idx))}
                {wedgePearls.map((s, idx) => (
                  <mesh key={idx} position={s.pos}>
                    <sphereGeometry args={[0.042, 8, 8]} />
                    <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.25} />
                  </mesh>
                ))}
              </group>
            </>
          )}
        </>
      )}

      {/* === BUNDT STYLE === */}
      {style === 'bundt' && bundtGeos && (
        <>
          {!showCutGap ? (
            <mesh castShadow receiveShadow geometry={bundtGeos.full}>
              <meshPhysicalMaterial color={meta.icingColor} roughness={0.26} clearcoat={0.5} />
            </mesh>
          ) : (
            <>
              <group>
                <mesh castShadow receiveShadow geometry={bundtGeos.rest}>
                  <meshPhysicalMaterial color={meta.icingColor} roughness={0.26} clearcoat={0.5} />
                </mesh>
                {[SLICE_START_ANGLE, SLICE_END_ANGLE].map((ang, i) => (
                  <mesh
                    key={i}
                    position={[Math.sin(ang) * 0.76, 0.36, Math.cos(ang) * 0.76]}
                    rotation={[0, ang - Math.PI / 2, 0]}
                  >
                    <circleGeometry args={[0.34, 24]} />
                    <meshStandardMaterial map={crossSectionTex} side={THREE.DoubleSide} roughness={0.6} />
                  </mesh>
                ))}
              </group>
              <group ref={sliceRef}>
                <mesh castShadow receiveShadow geometry={bundtGeos.wedge}>
                  <meshPhysicalMaterial color={meta.icingColor} roughness={0.26} clearcoat={0.5} />
                </mesh>
                {[SLICE_START_ANGLE, SLICE_END_ANGLE].map((ang, i) => (
                  <mesh
                    key={i}
                    position={[Math.sin(ang) * 0.76, 0.36, Math.cos(ang) * 0.76]}
                    rotation={[0, ang - Math.PI / 2, 0]}
                  >
                    <circleGeometry args={[0.34, 24]} />
                    <meshStandardMaterial map={crossSectionTex} side={THREE.DoubleSide} roughness={0.6} />
                  </mesh>
                ))}
              </group>
            </>
          )}
        </>
      )}

      {/* === SPHERE STYLE === */}
      {style === 'sphere' && sphereGeos && (
        <>
          {!showCutGap ? (
            <group position={[0, 0.76, 0]}>
              <mesh castShadow receiveShadow geometry={sphereGeos.full}>
                <meshPhysicalMaterial color={meta.icingColor} roughness={0.28} clearcoat={0.5} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.91, 0.05, 10, 48]} />
                <meshStandardMaterial color={meta.accentColor} roughness={0.3} />
              </mesh>
            </group>
          ) : (
            <>
              <group position={[0, 0.76, 0]}>
                <mesh castShadow receiveShadow geometry={sphereGeos.rest}>
                  <meshPhysicalMaterial color={meta.icingColor} roughness={0.28} clearcoat={0.5} />
                </mesh>
                {[SLICE_START_ANGLE, SLICE_END_ANGLE].map((ang, i) => (
                  <mesh key={i} geometry={halfDiskGeo} rotation={[0, ang - Math.PI / 2, 0]}>
                    <meshStandardMaterial map={crossSectionTex} side={THREE.DoubleSide} roughness={0.6} />
                  </mesh>
                ))}
              </group>
              <group ref={sliceRef}>
                <group position={[0, 0.76, 0]}>
                  <mesh castShadow receiveShadow geometry={sphereGeos.wedge}>
                    <meshPhysicalMaterial color={meta.icingColor} roughness={0.28} clearcoat={0.5} />
                  </mesh>
                  {[SLICE_START_ANGLE, SLICE_END_ANGLE].map((ang, i) => (
                    <mesh key={i} geometry={halfDiskGeo} rotation={[0, ang - Math.PI / 2, 0]}>
                      <meshStandardMaterial map={crossSectionTex} side={THREE.DoubleSide} roughness={0.6} />
                    </mesh>
                  ))}
                </group>
              </group>
            </>
          )}
        </>
      )}

      {/* Candles anchored strictly on the main cake */}
      {candlePositions.map((pos, idx) => (
        <CandleMesh key={idx} position={pos} lit={candlesLit} blowing={blowing} index={idx} />
      ))}

      {/* Frosting crumb particles on slice */}
      <FrostingCrumbBurst active={showCutGap} />

      {showTable && <PartyTableEnvironment receiverName={receiverName} />}

      {/* Interactive Silver Knife */}
      {showKnife && (
        <group
          ref={knifeRef}
          position={[0.7, topY + 0.55, 0.6]}
          onClick={(e) => {
            e.stopPropagation()
            onCut?.()
          }}
        >
          {/* Steel Blade */}
          <mesh castShadow position={[0, 0, 0.08]}>
            <boxGeometry args={[0.028, 0.14, 1.05]} />
            <meshStandardMaterial
              color="#f8fafc"
              metalness={0.52}
              roughness={0.18}
              emissive="#94a3b8"
              emissiveIntensity={0.22}
            />
          </mesh>
          {/* Polished Rose-Gold Handle */}
          <mesh castShadow position={[0, 0, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.048, 0.056, 0.42, 16]} />
            <meshStandardMaterial color="#db2777" metalness={0.25} roughness={0.32} />
          </mesh>
        </group>
      )}
    </group>
  )
}

export function Cake3D(props: Cake3DProps) {
  return (
    <div className="relative w-full h-full min-h-[260px]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 2.55, 5.15], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.72} />
        <directionalLight
          castShadow
          position={[4, 7, 5]}
          intensity={1.55}
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <pointLight position={[-4, 3, -3]} color="#d946ef" intensity={1.1} />
        <pointLight position={[3, 2, -4]} color="#38bdf8" intensity={0.9} />
        <CakeBody
          flavor={props.flavor}
          style={props.style}
          candles={props.candles}
          candlesLit={props.candlesLit}
          isCut={props.isCut}
          cutState={props.cutState}
          showKnife={props.showKnife}
          showTable={props.showTable}
          onCut={props.onCut}
          receiverName={props.receiverName}
          blowing={props.blowing}
        />
        <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.1} />
      </Canvas>
    </div>
  )
}
