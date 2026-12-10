import { useEffect, useRef } from 'react'

export function Car() {
  return (
    <svg className="car-art" viewBox="0 0 120 48" role="img" aria-label="Race car">
      <rect x="2" y="8" width="8" height="22" rx="2" fill="var(--ink)" />
      <path d="M8 30 L8 22 Q30 12 52 14 L64 8 Q76 6 82 16 L108 22 Q118 24 116 32 L112 36 L12 36 Z" fill="var(--red)" />
      <path d="M58 15 Q68 8 76 15 L74 20 L58 20 Z" fill="var(--yellow)" />
      <rect x="20" y="24" width="72" height="4" rx="2" fill="#fff" opacity=".9" />
      <circle cx="30" cy="36" r="10" fill="var(--ink)" />
      <circle cx="30" cy="36" r="4" fill="var(--yellow)" />
      <circle cx="92" cy="36" r="10" fill="var(--ink)" />
      <circle cx="92" cy="36" r="4" fill="var(--yellow)" />
    </svg>
  )
}

export function Stars({ count, size = 'sm' }) {
  return (
    <span className={`stars stars-${size}`} role="img" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={n <= count ? 'star on' : 'star'}>
          <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z" />
        </svg>
      ))}
    </span>
  )
}

const CONFETTI = ['#e2382b', '#ffc93c', '#3fa7e8', '#2fbf8f', '#b07cf0', '#ff9a3d']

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
