import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CAKE_FLAVOR_META } from '../../constants/cake'
import { CakeFlavor, CakeStyle } from '../../types/surprise'

interface Cake3DProps {
  flavor: CakeFlavor
  style: CakeStyle
  candles: number
  candlesLit: boolean
  isCut: boolean
  showKnife?: boolean
  showTable?: boolean
  onCut?: () => void
  receiverName?: string
  blowing?: boolean
}

function createHeartShape(scale = 1) {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.35 * scale)
  shape.bezierCurveTo(0, 0.8 * scale, -0.75 * scale, 0.85 * scale, -0.75 * scale, 0.25 * scale)
  shape.bezierCurveTo(-0.75 * scale, -0.25 * scale, 0, -0.65 * scale, 0, -0.9 * scale)
  shape.bezierCurveTo(0, -0.65 * scale, 0.75 * scale, -0.25 * scale, 0.75 * scale, 0.25 * scale)
  shape.bezierCurveTo(0.75 * scale, 0.85 * scale, 0, 0.8 * scale, 0, 0.35 * scale)
  return shape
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
      <mesh castShadow position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.48, 12]} />
        <meshStandardMaterial color={color} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.51, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.07, 6]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>
      {lit && (
        <group position={[0, 0.59, 0]}>
          <mesh ref={flameRef}>
            <coneGeometry args={[0.052, 0.16, 12]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh scale={0.55} position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <pointLight ref={lightRef} color="#fb923c" intensity={1.3} distance={2.5} />
        </group>
      )}
    </group>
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
      {/* Wooden Table Top */}
      <mesh receiveShadow position={[0, -0.72, 0]}>
        <boxGeometry args={[6.4, 0.16, 3.6]} />
        <meshStandardMaterial color="#3b1d0e" roughness={0.6} metalness={0.1} />
      </mesh>
      {/* Table Legs */}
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

      {/* Back Happy Birthday Banner */}
      {bannerTex && (
        <mesh position={[0, 1.85, -1.75]}>
          <planeGeometry args={[2.8, 0.88]} />
          <meshBasicMaterial map={bannerTex} />
        </mesh>
      )}

      {/* Wrapped Gift Boxes on Right */}
      <group position={[2.05, -0.38, 0.25]} rotation={[0, -0.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.62, 0.52, 0.62]} />
          <meshStandardMaterial color="#db2777" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.65, 0.54, 0.12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0]}>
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

      {/* Party Drinks */}
      <mesh position={[-1.55, -0.42, 0.45]}>
        <cylinderGeometry args={[0.11, 0.08, 0.44, 16]} />
        <meshPhysicalMaterial color="#fb923c" transparent opacity={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[1.38, -0.42, 0.45]}>
        <cylinderGeometry args={[0.11, 0.08, 0.44, 16]} />
        <meshPhysicalMaterial color="#f43f5e" transparent opacity={0.85} roughness={0.2} />
      </mesh>

      {/* Table Balloons */}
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

function CakeBody({
  flavor,
  style,
  candles,
  candlesLit,
  isCut,
  showKnife,
  showTable,
  onCut,
  receiverName,
  blowing,
}: Cake3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const sliceRef = useRef<THREE.Group>(null)
  const knifeRef = useRef<THREE.Group>(null)
  const meta = CAKE_FLAVOR_META[flavor]

  const heartGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(createHeartShape(1.4), {
      depth: 0.72,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    })
    g.rotateX(-Math.PI / 2)
    g.center()
    return g
  }, [])

  const candlePositions = useMemo(() => {
    const count = Math.max(1, Math.min(12, candles))
    const topY =
      style === 'grand'
        ? 1.55
        : style === 'tower'
        ? 1.75
        : style === 'sphere'
        ? 1.15
        : style === 'bundt'
        ? 0.65
        : 1.05
    const radius = count === 1 ? 0 : style === 'tower' ? 0.34 : 0.48
    return Array.from({ length: count }, (_, i) => {
      if (count === 1) return [0, topY, 0] as [number, number, number]
      const angle = (i / count) * Math.PI * 2
      return [Math.cos(angle) * radius, topY, Math.sin(angle) * radius] as [number, number, number]
    })
  }, [candles, style])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.25
    }
    if (sliceRef.current) {
      const targetX = isCut ? 0.55 : 0
      const targetZ = isCut ? 0.55 : 0
      sliceRef.current.position.x = THREE.MathUtils.lerp(sliceRef.current.position.x, targetX, 0.08)
      sliceRef.current.position.z = THREE.MathUtils.lerp(sliceRef.current.position.z, targetZ, 0.08)
    }
    if (knifeRef.current && showKnife) {
      if (isCut) {
        knifeRef.current.position.y = THREE.MathUtils.lerp(knifeRef.current.position.y, 0.45, 0.12)
      } else {
        knifeRef.current.position.y = 1.65 + Math.sin(t * 3) * 0.12
      }
    }
  })

  const sprinkles = useMemo(() => {
    const colors = ['#f472b6', '#38bdf8', '#fbbf24', '#a855f7', '#34d399']
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2
      const r = 0.72 + (i % 3) * 0.16
      return {
        pos: [Math.cos(angle) * r, 0.56, Math.sin(angle) * r] as [number, number, number],
        color: colors[i % colors.length],
      }
    })
  }, [])

  return (
    <group ref={groupRef} position={[0, -0.45, 0]}>
      {/* Cake Stand */}
      <mesh receiveShadow position={[0, -0.18, 0]}>
        <cylinderGeometry args={[1.65, 1.75, 0.12, 48]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.65} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.32, 0.65, 0.52, 32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Cake Geometry by Style */}
      {style === 'heart' ? (
        <group position={[0, 0.35, 0]}>
          <mesh castShadow receiveShadow geometry={heartGeo}>
            <meshPhysicalMaterial color={meta.baseColor} roughness={0.4} clearcoat={0.25} />
          </mesh>
          <mesh position={[0, 0.38, 0]} scale={[0.96, 0.25, 0.96]} geometry={heartGeo}>
            <meshPhysicalMaterial color={meta.icingColor} roughness={0.25} clearcoat={0.5} />
          </mesh>
        </group>
      ) : style === 'modern' || style === 'tiered_square' ? (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
            <boxGeometry args={[2.1, 0.65, 2.1]} />
            <meshStandardMaterial color={meta.baseColor} roughness={0.42} />
          </mesh>
          <mesh castShadow position={[0, 0.63, 0]}>
            <boxGeometry args={[2.15, 0.1, 2.15]} />
            <meshStandardMaterial color={meta.icingColor} roughness={0.25} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.88, 0]}>
            <boxGeometry args={[1.38, 0.48, 1.38]} />
            <meshStandardMaterial color={meta.baseColor} roughness={0.42} />
          </mesh>
          <mesh castShadow position={[0, 1.12, 0]}>
            <boxGeometry args={[1.42, 0.08, 1.42]} />
            <meshStandardMaterial color={meta.icingColor} roughness={0.25} />
          </mesh>
        </group>
      ) : style === 'hexagon' ? (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.65, 6]} />
            <meshStandardMaterial color={meta.baseColor} roughness={0.4} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.82, 0.82, 0.5, 6]} />
            <meshStandardMaterial color={meta.icingColor} roughness={0.28} />
          </mesh>
        </group>
      ) : style === 'bundt' ? (
        <group position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow receiveShadow>
            <torusGeometry args={[0.78, 0.38, 24, 48]} />
            <meshPhysicalMaterial color={meta.baseColor} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, -0.14]}>
            <torusGeometry args={[0.78, 0.32, 20, 48]} />
            <meshPhysicalMaterial color={meta.icingColor} roughness={0.22} clearcoat={0.6} />
          </mesh>
        </group>
      ) : style === 'sphere' ? (
        <group position={[0, 0.55, 0]}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.92, 32, 32]} />
            <meshPhysicalMaterial color={meta.baseColor} roughness={0.35} clearcoat={0.4} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <torusGeometry args={[0.88, 0.08, 12, 48]} />
            <meshStandardMaterial color={meta.accentColor} metalness={0.3} roughness={0.3} />
          </mesh>
        </group>
      ) : style === 'pillow' ? (
        <group>
          <mesh castShadow receiveShadow position={[0, 0.35, 0]} scale={[1.25, 0.55, 1.05]}>
            <sphereGeometry args={[1, 28, 28]} />
            <meshPhysicalMaterial color={meta.baseColor} roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0, 0.78, 0]} scale={[0.85, 0.45, 0.75]}>
            <sphereGeometry args={[0.9, 28, 28]} />
            <meshPhysicalMaterial color={meta.icingColor} roughness={0.25} clearcoat={0.4} />
          </mesh>
        </group>
      ) : (
        /* classic, grand, tower */
        <group>
          <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
            <cylinderGeometry args={[1.22, 1.26, 0.62, 40]} />
            <meshStandardMaterial color={meta.baseColor} roughness={0.42} />
          </mesh>
          <mesh castShadow position={[0, 0.56, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.1, 40]} />
            <meshPhysicalMaterial color={meta.icingColor} roughness={0.22} clearcoat={0.5} />
          </mesh>

          <group ref={sliceRef}>
            <mesh castShadow receiveShadow position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.86, 0.88, 0.5, 40]} />
              <meshStandardMaterial color={meta.baseColor} roughness={0.42} />
            </mesh>
            <mesh castShadow position={[0, 1.03, 0]}>
              <cylinderGeometry args={[0.89, 0.89, 0.08, 40]} />
              <meshPhysicalMaterial color={meta.icingColor} roughness={0.22} clearcoat={0.5} />
            </mesh>
          </group>

          {(style === 'grand' || style === 'tower') && (
            <>
              <mesh castShadow receiveShadow position={[0, 1.28, 0]}>
                <cylinderGeometry args={[0.56, 0.58, 0.48, 36]} />
                <meshStandardMaterial color={meta.baseColor} roughness={0.42} />
              </mesh>
              <mesh castShadow position={[0, 1.52, 0]}>
                <cylinderGeometry args={[0.58, 0.58, 0.08, 36]} />
                <meshPhysicalMaterial color={meta.icingColor} roughness={0.22} clearcoat={0.5} />
              </mesh>
            </>
          )}

          {style === 'tower' && (
            <mesh castShadow receiveShadow position={[0, 1.66, 0]}>
              <cylinderGeometry args={[0.38, 0.4, 0.25, 32]} />
              <meshStandardMaterial color={meta.accentColor} roughness={0.3} />
            </mesh>
          )}

          {/* Sprinkles & frosting pearls */}
          {sprinkles.map((s, idx) => (
            <mesh key={idx} position={s.pos}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.25} />
            </mesh>
          ))}
        </group>
      )}

      {/* Candles */}
      {candlePositions.map((pos, idx) => (
        <CandleMesh key={idx} position={pos} lit={candlesLit} blowing={blowing} index={idx} />
      ))}

      {showTable && <PartyTableEnvironment receiverName={receiverName} />}

      {/* Interactive Knife for cutting stage */}
      {showKnife && (
        <group
          ref={knifeRef}
          position={[0.7, 1.65, 0.6]}
          rotation={[0, -0.5, -0.4]}
          onClick={(e) => {
            e.stopPropagation()
            onCut?.()
          }}
        >
          <mesh castShadow position={[0, 0, 0]}>
            <boxGeometry args={[0.04, 0.14, 1.1]} />
            <meshStandardMaterial color="#f8fafc" metalness={0.9} roughness={0.12} />
          </mesh>
          <mesh castShadow position={[0, 0, 0.72]}>
            <cylinderGeometry args={[0.055, 0.06, 0.42, 16]} />
            <meshStandardMaterial color="#d946ef" roughness={0.35} />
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
        camera={{ position: [0, 2.3, 4.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight
          castShadow
          position={[4, 7, 5]}
          intensity={1.5}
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
