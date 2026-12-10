const FINGERS = ['pinky', 'ring', 'middle', 'index', 'thumb']

/** One stylized hand. The finger to use lights up. */
export default function Hand({ side, active }) {
  const order = side === 'L' ? FINGERS : [...FINGERS].reverse()
  const isOn = (kind) => active.includes(kind === 'thumb' ? 'thumb' : `${side}-${kind}`)
  return (
    <div className={`hand hand-${side}`} aria-hidden="true">
      <div className="fingers">
        {order.map((kind) => (
          <span key={kind} className={`finger finger-${kind} f-${kind}${isOn(kind) ? ' on' : ''}`} />
        ))}
      </div>
      <span className="hand-name">{side === 'L' ? 'Left' : 'Right'}</span>
    </div>
  )
}
