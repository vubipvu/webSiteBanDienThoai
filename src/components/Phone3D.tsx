import { useEffect, useRef } from 'react'
import './Phone3D.css'

type Props = {
  image?: string
  name?: string
}

export function Phone3D({ image, name }: Props) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    const phone = phoneRef.current
    if (!scene || !phone) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let t = 1.05
    let targetX = 0
    let targetY = 0
    let curX = 0
    let curY = 0

    const onMove = (e: PointerEvent) => {
      const r = scene.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      targetX = ny * -16
      targetY = nx * 22
    }

    const onLeave = () => {
      targetX = 0
      targetY = 0
    }

    const tick = () => {
      t += 0.007
      curX += (targetX - curX) * 0.08
      curY += (targetY - curY) * 0.08
      const autoY = Math.sin(t) * 14
      const autoX = Math.cos(t * 0.7) * 5
      phone.style.transform = `rotateX(${14 + autoX + curX}deg) rotateY(${-26 + autoY + curY}deg)`
      raf = requestAnimationFrame(tick)
    }

    scene.addEventListener('pointermove', onMove)
    scene.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      scene.removeEventListener('pointermove', onMove)
      scene.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className="phone3d" ref={sceneRef} aria-hidden="true">
      <div className="phone3d__aura" />
      <div className="phone3d__phone" ref={phoneRef}>
        <div className="phone3d__face phone3d__front">
          <div className="phone3d__bezel">
            <span className="phone3d__island" />
            <div className="phone3d__screen">
              {image ? (
                <img src={image} alt="" />
              ) : (
                <div className="phone3d__wallpaper">
                  <span>ATM66</span>
                  <small>Mobile</small>
                </div>
              )}
            </div>
            <span className="phone3d__bar" />
          </div>
        </div>
        <div className="phone3d__face phone3d__back">
          <div className="phone3d__cam">
            <i />
            <i />
            <i />
            <b />
          </div>
          <span className="phone3d__logo">{name ? name.split(' ')[0] : 'ATM66'}</span>
        </div>
        <div className="phone3d__face phone3d__side phone3d__side--left" />
        <div className="phone3d__face phone3d__side phone3d__side--right" />
        <div className="phone3d__face phone3d__cap phone3d__cap--top" />
        <div className="phone3d__face phone3d__cap phone3d__cap--bottom" />
      </div>
      <div className="phone3d__shadow" />
    </div>
  )
}
