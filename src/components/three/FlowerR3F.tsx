import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { FlowerType } from '../../types/surprise'

function FlowerModel({ type, color }: { type: Exclude<FlowerType, null>; color: string }) {
  const grpRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (grpRef.current) {
      grpRef.current.rotation.y = clock.elapsedTime * 0.45
      grpRef.current.position.y = Math.sin(clock.elapsedTime * 1.4) * 0.06 - 0.3
    }
  })

  const stemCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -1.4, 0),
        new THREE.Vector3(0.08, -0.7, 0.04),
        new THREE.Vector3(-0.04, 0, -0.03),
        new THREE.Vector3(0, 0.5, 0),
      ]),
    []
  )

  const petals = useMemo(() => {
    if (type === 'sunflower') {
      return Array.from({ length: 18 }, (_, i) => (i / 18) * Math.PI * 2)
    }
    if (type === 'daisy') {
      return Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2)
    }
    if (type === 'tulip') {
      return Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2)
    }
    return Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2)
  }, [type])

  return (
    <group ref={grpRef} position={[0, -0.3, 0]}>
      {/* Stem */}
      <mesh>
        <tubeGeometry args={[stemCurve, 20, 0.05, 10, false]} />
        <meshStandardMaterial color="#15803d" roughness={0.5} />
      </mesh>
      {/* Leaves */}
      <mesh position={[0.25, -0.45, 0.05]} rotation={[0.2, 0, -0.8]} scale={[1.4, 0.45, 0.2]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial color="#22c55e" roughness={0.4} />
      </mesh>
      <mesh position={[-0.25, -0.75, -0.05]} rotation={[-0.2, 0, 0.8]} scale={[1.4, 0.45, 0.2]}>
        <sphereGeometry args={[0.26, 12, 12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.4} />
      </mesh>

      {/* Flower Head */}
      <group position={[0, 0.58, 0]} rotation={[0.35, 0, 0]}>
        {/* Center */}
        <mesh>
          <sphereGeometry args={[type === 'sunflower' ? 0.34 : 0.2, 20, 20]} />
          <meshStandardMaterial
            color={type === 'sunflower' ? '#451a03' : type === 'daisy' ? '#fbbf24' : color}
            roughness={0.55}
          />
        </mesh>

        {/* Petals */}
        {petals.map((angle, i) => {
          if (type === 'tulip') {
            return (
              <group key={i} rotation={[0, angle, 0]}>
                <mesh position={[0, 0.2, 0.22]} rotation={[0.22, 0, 0]} scale={[0.75, 1.35, 0.25]}>
                  <sphereGeometry args={[0.28, 14, 14]} />
                  <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.4} />
                </mesh>
              </group>
            )
          }
          if (type === 'rose') {
            const ring = i < 5 ? 0.2 : 0.34
            const tilt = i < 5 ? 0.45 : 0.8
            return (
              <group key={i} rotation={[0, angle + (i >= 5 ? 0.3 : 0), 0]}>
                <mesh position={[0, 0.1, ring]} rotation={[tilt, 0, 0]} scale={[0.9, 1.15, 0.24]}>
                  <sphereGeometry args={[0.28, 14, 14]} />
                  <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.35} />
                </mesh>
              </group>
            )
          }
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[0, 0, 0.46]} rotation={[1.35, 0, 0]} scale={[0.42, 1.45, 0.14]}>
                <sphereGeometry args={[0.26, 12, 12]} />
                <meshPhysicalMaterial color={color} roughness={0.3} clearcoat={0.25} />
              </mesh>
            </group>
          )
        })}
      </group>
    </group>
  )
}

function FireflyParticles({ color }: { color: string }) {
  const ptsRef = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const arr = new Float32Array(45 * 3)
    for (let i = 0; i < 45; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 3.4
      arr[i * 3 + 1] = (Math.random() - 0.3) * 2.4
      arr[i * 3 + 2] = (Math.random() - 0.5) * 2.2
    }
    return arr
  }, [])

  useFrame(({ clock }) => {
    if (ptsRef.current) {
      ptsRef.current.rotation.y = clock.elapsedTime * 0.12
    }
  })

  return (
    <points ref={ptsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={45} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color={color} transparent opacity={0.8} sizeAttenuation />
    </points>
  )
}

export function FlowerR3F({ type, color }: { type: FlowerType; color: string }) {
  if (!type) return null
  return (
    <div className="relative w-full h-full min-h-[240px]">
      <Canvas camera={{ position: [0, 0.6, 3.3], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[4, 6, 4]} intensity={1.5} />
        <pointLight position={[-3, 2, 2]} color={color} intensity={0.8} />
        <FireflyParticles color={color === '#ffffff' ? '#fde047' : color} />
        <FlowerModel type={type} color={color} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  )
}
