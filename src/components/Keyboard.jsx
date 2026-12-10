import { ROWS, fingerOf, fingerKind } from '../keyboard.js'

const ROW_NAMES = ['numbers', 'top', 'home', 'bottom']

/**
 * The on-screen keyboard.
 *   next      { base, shift, shiftSide } key to press now (play screen)
 *   wrongKey  a key that was just pressed by mistake
 *   heat      key → 'good' | 'ok' | 'weak' (grown-ups page)
 */
export default function Keyboard({ next, wrongKey, heat }) {
  const keyClass = (base) => {
    const classes = ['key']
    const kind = fingerKind(fingerOf(base))
    if (heat) classes.push(heat[base] ? `heat-${heat[base]}` : 'heat-none')
    else if (kind) classes.push(`f-${kind}`)
    if (next?.base === base) classes.push('next')
    if (wrongKey === base) classes.push('wrong')
    return classes.join(' ')
  }

  const shift = (side) => (
    <div className={`key shift f-pinky${next?.shiftSide === side ? ' next' : ''}`}>Shift</div>
  )

  return (
    <div className={`keyboard${heat ? ' is-heat' : ''}`} aria-hidden="true">
      {ROWS.map((row, i) => (
        <div className={`krow krow-${ROW_NAMES[i]}`} key={ROW_NAMES[i]}>
          {i === 3 && shift('L')}
          {row.map((base) => (
            <div className={keyClass(base)} key={base}>
              {base.toUpperCase()}
              {(base === 'f' || base === 'j') && <span className="bump" />}
            </div>
          ))}
          {i === 3 && shift('R')}
        </div>
      ))}
      <div className="krow krow-space">
        <div className={`${keyClass(' ')} space`}>Space</div>
      </div>
    </div>
  )
}
