import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CAKE_FLAVOR_META } from '../../constants/cake'
import { CakeFlavor } from '../../types/surprise'

function SliceMesh({ flavor, candleLit }: { flavor: CakeFlavor; candleLit: boolean }) {
  const grpRef = useRef<THREE.Group>(null)
  const flameRef = useRef<THREE.Mesh>(null)
  const meta = CAKE_FLAVOR_META[flavor]

  const wedgeGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(1.25, -0.45)
    shape.quadraticCurveTo(1.38, 0, 1.25, 0.45)
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.75,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.04,
      bevelThickness: 0.04,
    })
    g.rotateX(-Math.PI / 2)
    g.center()
    return g
  }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (grpRef.current) {
      grpRef.current.rotation.y = Math.sin(t * 0.45) * 0.35 - 0.5
    }
    if (flameRef.current && candleLit) {
      flameRef.current.scale.y = 1 + Math.sin(t * 14) * 0.15
    }
  })

  return (
    <group ref={grpRef}>
      {/* Plate */}
      <mesh position={[0, -0.46, 0]} receiveShadow>
        <cylinderGeometry args={[1.35, 1.25, 0.08, 36]} />
        <meshStandardMaterial color="#f1f5f9" metalness={0.4} roughness={0.25} />
      </mesh>
      {/* Sponge */}
      <mesh geometry={wedgeGeo} position={[0, 0, 0]} castShadow>
        <meshStandardMaterial color={meta.baseColor} roughness={0.42} />
      </mesh>
      {/* Frosting top */}
      <mesh geometry={wedgeGeo} position={[0, 0.38, 0]} scale={[1.02, 0.18, 1.02]}>
        <meshPhysicalMaterial color={meta.icingColor} roughness={0.25} clearcoat={0.5} />
      </mesh>
      {/* Candle */}
      <group position={[0.2, 0.65, 0]}>
        <mesh>
          <cylinderGeometry args={[0.045, 0.045, 0.44, 12]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
        {candleLit && (
          <group position={[0, 0.3, 0]}>
            <mesh ref={flameRef}>
              <coneGeometry args={[0.055, 0.16, 12]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>
            <pointLight color="#fb923c" intensity={1.4} distance={2.5} />
          </group>
        )}
      </group>
    </group>
  )
}

export function CakeSlice3D({ flavor, candleLit }: { flavor: CakeFlavor; candleLit: boolean }) {
  return (
    <div className="relative w-full h-full min-h-[240px]">
      <Canvas shadows camera={{ position: [0, 1.8, 3.4], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} />
        <pointLight position={[-3, 2, 2]} color="#d946ef" intensity={0.9} />
        <SliceMesh flavor={flavor} candleLit={candleLit} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  )
}
