import { onMount, onCleanup, createEffect, createSignal } from 'solid-js'
import Move3d from 'lucide-solid/icons/move-3d'

export default function Sculpture(props) {
  let host, canvas, render, view
  const [ready, setReady] = createSignal(false)
  const [visible, setVisible] = createSignal(false)
  let drag,
    disposed = false,
    angle = 0
  onMount(async () => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(host)
    let dispose
    onCleanup(() => {
      disposed = true
      observer.disconnect()
      dispose?.()
    })
    const { mount } = await import('./metal.js')
    if (disposed) return
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (!gl) return
    view = mount(canvas, gl, props.kind)
    render = () => view.draw(angle)
    const resize = new ResizeObserver(() => {
      view.resize()
      render()
    })
    const lost = () => setReady(false)
    const restore = () => {
      view.resize()
      render()
      setReady(true)
    }
    resize.observe(host)
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restore)
    dispose = () => {
      resize.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restore)
      view.dispose()
    }
    restore()
  })
  createEffect(() => {
    if (!ready() || !visible() || !props.motion) return
    let frame,
      last = performance.now()
    function loop(t) {
      if (!drag && t - last > 32) {
        angle += Math.min(64, t - last) * 0.00038
        view.settle(t - last)
        render()
        last = t
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    onCleanup(() => cancelAnimationFrame(frame))
  })
  function shift(dx, dy) {
    if (!view) return
    view.turn(dx * 0.014, dy * 0.014)
    render()
  }
  return (
    <div class="sculpture" data-kind={props.kind} ref={host} classList={{ ready: ready() }}>
      <canvas
        ref={canvas}
        aria-label={
          (props.kind === 'at'
            ? 'Chrome at sign'
            : props.kind === 'links'
              ? 'Interlocking chrome links'
              : 'Chrome knot') + (ready() ? '. Drag or use the arrow keys to rotate.' : '')
        }
        role="img"
        tabindex={ready() ? 0 : -1}
        onPointerDown={(e) => {
          if (!ready() || !e.isPrimary) return
          drag = [e.clientX, e.clientY]
          canvas.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (drag && e.isPrimary) {
            shift(e.clientX - drag[0], e.clientY - drag[1])
            drag = [e.clientX, e.clientY]
          }
        }}
        onPointerCancel={() => (drag = null)}
        onLostPointerCapture={() => (drag = null)}
        onKeyDown={(e) => {
          if (!e.key.startsWith('Arrow')) return
          e.preventDefault()
          shift(
            e.key === 'ArrowLeft' ? -14 : e.key === 'ArrowRight' ? 14 : 0,
            e.key === 'ArrowUp' ? -14 : e.key === 'ArrowDown' ? 14 : 0,
          )
        }}
      />
      {props.kind && <span class="cross" aria-hidden="true" />}
      {ready() && (
        <span class="drag">
          <Move3d size={17} /> {props.kind ? 'Drag to rotate' : 'Drag'}
        </span>
      )}
    </div>
  )
}
