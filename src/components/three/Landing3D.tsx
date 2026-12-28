import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const BALLOON_COLORS = [
  0xa855f7, // purple
  0xec4899, // pink
  0x38bdf8, // sky
  0xfbbf24, // amber
  0x10b981, // emerald
  0xf43f5e, // rose
  0x818cf8, // indigo
]

export function Landing3D() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100)
    camera.position.z = 16

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(window.innerWidth, window.innerHeight)
    container.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0xffffff, 0.65)
    scene.add(ambient)
    const keyLight = new THREE.DirectionalLight(0xffd1f7, 1.4)
    keyLight.position.set(6, 10, 10)
    scene.add(keyLight)
    const rimLight = new THREE.PointLight(0x38bdf8, 2.2, 35)
    rimLight.position.set(-8, -4, 6)
    scene.add(rimLight)

    // Balloons
    interface BalloonItem {
      group: THREE.Group
      speed: number
      swayFreq: number
      swayAmp: number
      phase: number
      baseX: number
    }
    const balloons: BalloonItem[] = []
    const sphereGeo = new THREE.SphereGeometry(1, 24, 24)
    const knotGeo = new THREE.ConeGeometry(0.14, 0.22, 10)

    const stringPts = [
      new THREE.Vector3(0, -1.25, 0),
      new THREE.Vector3(0.08, -2.1, 0.04),
      new THREE.Vector3(-0.07, -3.0, -0.04),
      new THREE.Vector3(0.04, -4.0, 0.02),
    ]
    const stringCurve = new THREE.CatmullRomCurve3(stringPts)
    const stringGeo = new THREE.TubeGeometry(stringCurve, 12, 0.015, 5, false)
    const stringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.26 })

    for (let i = 0; i < 18; i++) {
      const grp = new THREE.Group()
      const color = BALLOON_COLORS[i % BALLOON_COLORS.length]
      const mat = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15,
        transparent: true,
        opacity: 0.85,
      })

      const body = new THREE.Mesh(sphereGeo, mat)
      body.scale.set(0.95, 1.18, 0.95)
      grp.add(body)

      const knot = new THREE.Mesh(knotGeo, mat)
      knot.position.y = -1.22
      grp.add(knot)

      const tail = new THREE.Mesh(stringGeo, stringMat)
      grp.add(tail)

      const s = 0.45 + Math.random() * 0.85
      grp.scale.setScalar(s)

      const bx = (Math.random() - 0.5) * 26
      const by = (Math.random() - 0.5) * 20
      const bz = -2 - Math.random() * 12
      grp.position.set(bx, by, bz)
      scene.add(grp)

      balloons.push({
        group: grp,
        speed: 0.3 + Math.random() * 0.55,
        swayFreq: 0.5 + Math.random() * 0.8,
        swayAmp: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        baseX: bx,
      })
    }

    // Confetti squares
    interface ConfettiItem {
      mesh: THREE.Mesh
      vy: number
      vx: number
      rx: number
      ry: number
    }
    const confetti: ConfettiItem[] = []
    const confGeo = new THREE.PlaneGeometry(0.16, 0.24)
    for (let i = 0; i < 65; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: BALLOON_COLORS[i % BALLOON_COLORS.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
      const mesh = new THREE.Mesh(confGeo, mat)
      mesh.position.set((Math.random() - 0.5) * 26, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 10)
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI)
      scene.add(mesh)
      confetti.push({
        mesh,
        vy: 0.4 + Math.random() * 0.7,
        vx: (Math.random() - 0.5) * 0.25,
        rx: (Math.random() - 0.5) * 2.5,
        ry: (Math.random() - 0.5) * 2.5,
      })
    }

    let pointerX = 0
    let pointerY = 0
    const onMove = (e: MouseEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove, { passive: true })

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime

      if (!reducedMotion) {
        camera.position.x += (pointerX * 1.1 - camera.position.x) * 0.04
        camera.position.y += (-pointerY * 0.8 - camera.position.y) * 0.04
        camera.lookAt(0, 0, 0)

        for (const b of balloons) {
          b.group.position.y += b.speed * dt
          b.group.position.x = b.baseX + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp
          b.group.rotation.z = Math.cos(t * b.swayFreq + b.phase) * 0.08
          if (b.group.position.y > 14) {
            b.group.position.y = -14
          }
        }

        for (const c of confetti) {
          c.mesh.position.y -= c.vy * dt
          c.mesh.position.x += c.vx * dt
          c.mesh.rotation.x += c.rx * dt
          c.mesh.rotation.y += c.ry * dt
          if (c.mesh.position.y < -11) {
            c.mesh.position.y = 11
            c.mesh.position.x = (Math.random() - 0.5) * 26
          }
        }
      }

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />
}
