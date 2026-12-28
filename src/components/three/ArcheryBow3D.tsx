import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function BowAndHeartScene({ tension, shot }: { tension: number; shot: boolean }) {
  const heartRef = useRef<THREE.Mesh>(null)
  const arrowRef = useRef<THREE.Group>(null)
  const bowRef = useRef<THREE.Group>(null)

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0.25)
    s.bezierCurveTo(0, 0.65, -0.6, 0.65, -0.6, 0.2)
    s.bezierCurveTo(-0.6, -0.2, 0, -0.55, 0, -0.75)
    s.bezierCurveTo(0, -0.55, 0.6, -0.2, 0.6, 0.2)
    s.bezierCurveTo(0.6, 0.65, 0, 0.65, 0, 0.25)
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.25,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    })
    g.center()
    return g
  }, [])

  const bowCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.1, -0.3, 0),
        new THREE.Vector3(-0.55, 0.15, 0),
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(0.55, 0.15, 0),
        new THREE.Vector3(1.1, -0.3, 0),
      ]),
    []
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (heartRef.current) {
      heartRef.current.rotation.y = Math.sin(t * 1.3) * 0.35
      heartRef.current.position.y = 1.45 + Math.sin(t * 2) * 0.08
      if (shot) {
        heartRef.current.scale.setScalar(THREE.MathUtils.lerp(heartRef.current.scale.x, 1.35, 0.1))
      }
    }
    if (arrowRef.current) {
      const targetY = shot ? 1.45 : -1.05 - (tension / 100) * 0.65
      arrowRef.current.position.y = THREE.MathUtils.lerp(arrowRef.current.position.y, targetY, shot ? 0.22 : 0.25)
    }
    if (bowRef.current) {
      bowRef.current.scale.y = 1 + (tension / 100) * 0.08
    }
  })

  const pullZ = -(tension / 100) * 0.65

  return (
    <group>
      {/* Floating Target Heart */}
      <mesh ref={heartRef} geometry={heartGeo} position={[0, 1.45, 0]}>
        <meshPhysicalMaterial
          color={shot ? '#f43f5e' : '#ec4899'}
          emissive={shot ? '#fb7185' : '#9d174d'}
          emissiveIntensity={shot ? 0.9 : 0.35}
          roughness={0.1}
          metalness={0.35}
          clearcoat={1}
        />
      </mesh>

      {/* Bow Arc */}
      <group ref={bowRef} position={[0, -1.25, 0]}>
        <mesh>
          <tubeGeometry args={[bowCurve, 28, 0.055, 10, false]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.75} roughness={0.22} />
        </mesh>
        {/* Bowstring */}
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={3}
              array={new Float32Array([-1.1, -0.3, 0, 0, -0.3 + pullZ, 0, 1.1, -0.3, 0])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#fbcfe8" />
        </line>
      </group>

      {/* Arrow */}
      <group ref={arrowRef} position={[0, -1.05, 0]}>
        <mesh>
          <cylinderGeometry args={[0.025, 0.025, 1.35, 10]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <coneGeometry args={[0.075, 0.2, 10]} />
          <meshStandardMaterial color="#f43f5e" emissive="#fb7185" emissiveIntensity={0.5} />
        </mesh>
      </group>
    </group>
  )
}

export function ArcheryBow3D({ tension, shot }: { tension: number; shot: boolean }) {
  return (
    <div className="w-full h-64 sm:h-72">
      <Canvas camera={{ position: [0, 0.1, 4.4], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 4]} intensity={1.4} />
        <pointLight position={[0, 1.5, 2]} color="#ec4899" intensity={1.5} />
        <BowAndHeartScene tension={tension} shot={shot} />
      </Canvas>
    </div>
  )
}
