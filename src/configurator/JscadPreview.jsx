import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import modeling from '@jscad/modeling'
import { main as createJscadModel } from '../../3d_modells/travel_board_games/jscad/src/main.js'

const { geom3 } = modeling.geometries

function addGeometry(group, geometry) {
  if (Array.isArray(geometry)) {
    geometry.forEach((item) => addGeometry(group, item))
    return
  }
  if (!geometry) return

  const polygons = geom3.toPolygons(geometry)
  const positions = []
  polygons.forEach((polygon) => {
    const vertices = polygon.vertices
    for (let index = 1; index < vertices.length - 1; index += 1) {
      const triangle = [vertices[0], vertices[index], vertices[index + 1]]
      triangle.forEach((vertex) => positions.push(vertex[0], vertex[1], vertex[2]))
    }
  })

  const bufferGeometry = new THREE.BufferGeometry()
  bufferGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  bufferGeometry.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({
    color: 0xd7b15c,
    roughness: 0.65,
    metalness: 0,
    side: THREE.DoubleSide,
  })
  group.add(new THREE.Mesh(bufferGeometry, material))
}

export default function JscadPreview({ module, parameters }) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf3f1e8)
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 3000)
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const controls = new OrbitControls(camera, canvas)
    controls.enableDamping = true
    controls.dampingFactor = 0.08

    scene.add(new THREE.HemisphereLight(0xffffff, 0x766b55, 2.2))
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8)
    keyLight.position.set(180, -120, 220)
    scene.add(keyLight)
    const fillLight = new THREE.DirectionalLight(0xffdfb2, 1.4)
    fillLight.position.set(-180, 120, 100)
    scene.add(fillLight)

    sceneRef.current = { scene, camera, renderer, controls }

    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    let frame = 0
    const animate = () => {
      frame = window.requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      renderer.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    const current = sceneRef.current
    if (!current) return

    const group = new THREE.Group()
    const model = createJscadModel({ module, ...parameters })
    addGeometry(group, model)
    current.scene.children
      .filter((child) => child.userData.previewModel)
      .forEach((child) => current.scene.remove(child))
    group.userData.previewModel = true
    current.scene.add(group)

    const box = new THREE.Box3().setFromObject(group)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const distance = Math.max(size.x, size.y, size.z) * 1.7 + 80
    current.controls.target.copy(center)
    current.camera.position.set(center.x + distance, center.y - distance, center.z + distance)
    current.camera.near = Math.max(0.1, distance / 1000)
    current.camera.far = Math.max(3000, distance * 10)
    current.camera.updateProjectionMatrix()
    current.controls.update()
  }, [module, parameters])

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interaktive 3D-Vorschau"
      style={{ width: '100%', height: '420px', display: 'block', cursor: 'grab' }}
    />
  )
}
