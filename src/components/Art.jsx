import { useEffect, useRef } from 'react'
import { CREATURES } from '../creatures.js'
import Animal from './Animal.jsx'

/** A little window onto a habitat, with its animal standing in it. */
export function Scene({ id, hidden = false, className = '' }) {
  const c = CREATURES[id]
  return (
    <div
      className={`scene${c.water ? ' scene-water' : ''}${c.night ? ' scene-night' : ''} ${className}`}
      style={{ '--sky': c.sky, '--ground': c.ground }}
    >
      <div className="scene-sun" />
      <div className="scene-ground" />
      <div className={`scene-animal${c.lift ? ' lifted' : ''}`}>
        <Animal id={id} label={c.name} hidden={hidden} />
      </div>
    </div>
  )
}

export function Paws({ count, size = 'sm' }) {
  return (
    <span className={`paws paws-${size}`} role="img" aria-label={`${count} of 3 paw prints`}>
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={n <= count ? 'paw on' : 'paw'}>
          <ellipse cx="12" cy="16" rx="6" ry="5" />
          <ellipse cx="4.5" cy="10.5" rx="2.3" ry="3" />
          <ellipse cx="9.3" cy="6" rx="2.3" ry="3.2" />
          <ellipse cx="14.7" cy="6" rx="2.3" ry="3.2" />
          <ellipse cx="19.5" cy="10.5" rx="2.3" ry="3" />
        </svg>
      ))}
    </span>
  )
}

/** Hills along the bottom edge of the dark header. */
export function Ridge() {
  return (
    <svg className="ridge" viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 30 V16 Q60 0 120 15 T240 12 T360 17 T480 10 T600 17 T720 12 T840 17 T960 10 T1080 17 T1200 12 V30 Z" />
    </svg>
  )
}

const CONFETTI = ['#e2622b', '#ffc93c', '#3fa7e8', '#2fbf8f', '#b07cf0', '#7cc36a']

export function Confetti() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const g = canvas.getContext('2d')
    const w = (canvas.width = canvas.offsetWidth)
    const h = (canvas.height = canvas.offsetHeight)
    const bits = Array.from({ length: 140 }, (_, i) => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h * 0.6,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 4,
      size: 6 + Math.random() * 8,
      spin: Math.random() * Math.PI,
      color: CONFETTI[i % CONFETTI.length],
    }))
    let frame
    const started = performance.now()
    const draw = (now) => {
      g.clearRect(0, 0, w, h)
      for (const b of bits) {
        b.x += b.vx
        b.y += b.vy
        b.spin += 0.12
        g.save()
        g.translate(b.x, b.y)
        g.rotate(b.spin)
        g.fillStyle = b.color
        g.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2)
        g.restore()
      }
      if (now - started < 4000) frame = requestAnimationFrame(draw)
      else g.clearRect(0, 0, w, h)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  return <canvas ref={ref} className="confetti" aria-hidden="true" />
}
