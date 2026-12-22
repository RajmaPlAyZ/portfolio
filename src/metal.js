import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  CanvasTexture,
  EquirectangularReflectionMapping,
  SRGBColorSpace,
  MeshStandardMaterial,
  Mesh,
  TorusKnotGeometry,
  Group,
  Vector3,
  TubeGeometry,
  CatmullRomCurve3,
  SphereGeometry,
} from 'three'

// A small studio light map for the polished surface.
function studio() {
  const image = document.createElement('canvas')
  image.width = 1024
  image.height = 512
  const ctx = image.getContext('2d')
  const ramp = ctx.createLinearGradient(0, 0, 0, 512)
  for (const [at, color] of [
    [0, '#fefefe'],
    [0.22, '#85888c'],
    [0.3, '#ffffff'],
    [0.32, '#141414'],
    [0.48, '#090808'],
    [0.52, '#c3c6cb'],
    [0.68, '#ffffff'],
    [0.76, '#494c4e'],
    [0.9, '#090909'],
    [1, '#eaeaea'],
  ])
    ramp.addColorStop(at, color)
  ctx.fillStyle = ramp
  ctx.fillRect(0, 0, 1024, 512)
  for (const [x, y, w, h, c] of [
    [16, 42, 95, 380, '#131316'],
    [147, 65, 127, 240, '#ffffff'],
    [300, 100, 55, 295, '#121214'],
    [316, 190, 8, 210, '#ff6020'],
    [430, 320, 187, 130, '#eceef5'],
    [620, 80, 85, 300, '#060708'],
    [725, 130, 41, 230, '#ffffff'],
    [866, 32, 12, 366, '#ffffff'],
    [790, 235, 19, 230, '#fe571b'],
  ]) {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  const map = new CanvasTexture(image)
  map.mapping = EquirectangularReflectionMapping
  map.colorSpace = SRGBColorSpace
  return map
}

// Build the curved strokes in local coordinates so the metal reflects light as it turns.
function arc(x, y, rx, ry, start, end, steps = 32) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = start + ((end - start) * i) / steps
    return new Vector3(x + rx * Math.cos(t), y + ry * Math.sin(t), 0)
  })
}
function tube(points, radius, closed = true) {
  return new TubeGeometry(new CatmullRomCurve3(points, closed), 160, radius, 32, closed)
}
function atSign(body, metal) {
  const bowl = arc(-0.08, 0, 0.61, 0.68, 0, Math.PI * 2, 56)
  bowl.pop()
  const stroke = [
    ...arc(0, 0, 1.45, 1.45, -0.92, -2 * Math.PI, 64),
    ...arc(0.99, 0, 0.46, 0.52, 0, -Math.PI).slice(1),
    new Vector3(0.53, 0.56, 0),
  ]
  body.add(new Mesh(tube(bowl, 0.215), metal), new Mesh(tube(stroke, 0.215, false), metal))
  for (const end of [stroke[0], stroke.at(-1)]) {
    const cap = new Mesh(new SphereGeometry(0.215, 32, 24), metal)
    cap.position.copy(end)
    body.add(cap)
  }
}
function links(body, metal) {
  const half = Math.PI / 2
  const path = [...arc(0.55, 0, 0.68, 0.68, -half, half), ...arc(-0.55, 0, 0.68, 0.68, half, 3 * half)]
  for (const side of [-1, 1]) {
    const link = new Mesh(tube(path, 0.29), metal)
    link.position.x = side * 0.72
    link.rotation.x = (side * Math.PI) / 4
    body.add(link)
  }
}
export function mount(canvas, context, kind) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
  const scene = new Scene()
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 100)
  camera.position.z = 8
  const map = studio()
  const chrome = new MeshStandardMaterial({
    metalness: 1,
    roughness: 0.13,
    envMap: map,
    envMapIntensity: 1.24,
  })
  const body = new Group()
  if (kind === 'at') atSign(body, chrome)
  else if (kind === 'links') links(body, chrome)
  else body.add(new Mesh(new TorusKnotGeometry(1, 0.39, 256, 48, 2, 3).center(), chrome))
  scene.add(body)
  const radius = kind === 'links' ? 2.52 : 2.18
  let pitch = 0,
    yaw = 0
  return {
    resize() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.right = radius * Math.max(1, w / h)
      camera.top = radius * Math.max(1, h / w)
      camera.left = -camera.right
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
    },
    turn(x, y) {
      pitch += y
      yaw += x
    },
    settle(elapsed) {
      if (!kind) return
      const decay = Math.exp(-Math.min(64, elapsed) / 1500)
      yaw *= decay
      pitch *= decay
    },
    draw(angle) {
      if (kind === 'at') {
        body.rotation.set(
          pitch + 0.18 * Math.sin(angle * 1.8) - 0.2,
          yaw + 0.5 * Math.cos(angle * 1.4),
          0.12 + 0.12 * Math.sin(angle),
        )
      } else if (kind === 'links') {
        body.rotation.set(
          pitch + 0.24 * Math.sin(angle * 1.6),
          yaw + 0.41 * Math.cos(angle * 1.4),
          0.66 + 0.17 * Math.sin(angle),
        )
      } else {
        body.rotation.set(pitch + Math.sin(angle) * 0.2 - 0.42, yaw + angle * 0.7 - 0.3, angle + 0.4)
      }
      renderer.render(scene, camera)
    },
    dispose() {
      for (const mesh of body.children) mesh.geometry.dispose()
      chrome.dispose()
      map.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
