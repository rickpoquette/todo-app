// Simple flat drawings, all facing right, all on a 120 x 80 canvas.

const INK = '#1d2a24'
const Eye = ({ x, y, r = 2 }) => <circle cx={x} cy={y} r={r} fill={INK} />

function Canine({ coat, legs, light }) {
  return (
    <>
      <g transform="rotate(-22 24 44)">
        <ellipse cx="22" cy="44" rx="19" ry="8" fill={coat} />
        <circle cx="7" cy="44" r="6.5" fill={light} />
      </g>
      {[36, 45, 68, 77].map((x) => (
        <rect key={x} x={x} y="52" width="6" height="22" rx="3" fill={legs} />
      ))}
      <ellipse cx="56" cy="48" rx="29" ry="14" fill={coat} />
      <ellipse cx="78" cy="53" rx="9" ry="8" fill={light} />
      <polygon points="79,28 81,9 90,24" fill={coat} />
      <polygon points="89,26 96,9 100,28" fill={coat} />
      <circle cx="89" cy="36" r="12.5" fill={coat} />
      <polygon points="93,31 113,41 94,47" fill={coat} />
      <ellipse cx="96" cy="43" rx="7" ry="4.5" fill={light} />
      <circle cx="111" cy="41" r="2.6" fill={INK} />
      <Eye x={93} y={34} />
    </>
  )
}

function BigCat({ coat, light, children, thick = false }) {
  const legW = thick ? 8 : 5
  return (
    <>
      <path d="M28 42 Q8 38 7 20" fill="none" stroke={coat} strokeWidth={thick ? 6 : 5} strokeLinecap="round" />
      {[33, 43, 69, 79].map((x) => (
        <rect key={x} x={x} y="48" width={legW} height="26" rx={legW / 2} fill={coat} />
      ))}
      <ellipse cx="56" cy="43" rx="31" ry={thick ? 14 : 11} fill={coat} />
      <circle cx="85" cy="21" r="4.5" fill={coat} />
      <circle cx="96" cy="20" r="4.5" fill={coat} />
      <circle cx="92" cy="31" r="11.5" fill={coat} />
      <ellipse cx="100" cy="36" rx="6.5" ry="5.5" fill={light} />
      <circle cx="105" cy="34" r="2" fill={INK} />
      <Eye x={94} y={28} />
      {children}
    </>
  )
}

const ART = {
  rabbit: () => (
    <>
      <circle cx="26" cy="52" r="7" fill="#fff" />
      <ellipse cx="54" cy="52" rx="28" ry="20" fill="#b89c84" />
      <ellipse cx="44" cy="71" rx="15" ry="5" fill="#a58a73" />
      <ellipse cx="78" cy="71" rx="8" ry="4" fill="#a58a73" />
      <ellipse cx="79" cy="16" rx="5" ry="15" fill="#b89c84" transform="rotate(-12 79 16)" />
      <ellipse cx="90" cy="15" rx="5" ry="15" fill="#b89c84" transform="rotate(8 90 15)" />
      <ellipse cx="90" cy="16" rx="2.2" ry="10" fill="#f2b8b0" transform="rotate(8 90 15)" />
      <circle cx="85" cy="39" r="14" fill="#b89c84" />
      <circle cx="98" cy="42" r="2" fill="#e88a8a" />
      <Eye x={90} y={36} r={2.4} />
    </>
  ),

  fox: () => <Canine coat="#e8762c" legs="#3a2a22" light="#fff4e6" />,
  wolf: () => <Canine coat="#8793a0" legs="#6b7682" light="#e6ebef" />,

  frog: () => (
    <>
      <ellipse cx="36" cy="62" rx="18" ry="8" fill="#3d9447" transform="rotate(-25 36 62)" />
      <ellipse cx="30" cy="73" rx="14" ry="4" fill="#3d9447" />
      <ellipse cx="58" cy="52" rx="30" ry="18" fill="#56b85a" />
      <ellipse cx="62" cy="61" rx="22" ry="8" fill="#d6edaa" />
      <ellipse cx="80" cy="66" rx="5" ry="9" fill="#3d9447" />
      <ellipse cx="84" cy="74" rx="9" ry="3.2" fill="#3d9447" />
      <circle cx="82" cy="33" r="10" fill="#56b85a" />
      <circle cx="84" cy="32" r="6" fill="#fff" />
      <Eye x={85.5} y={32} r={3} />
      <path d="M68 50 Q82 56 91 46" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),

  cheetah: () => (
    <BigCat coat="#e9b44c" light="#f8e8bd">
      <path d="M95 30 L98 38" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      {[[36, 41], [43, 37], [50, 45], [57, 38], [64, 45], [71, 39], [78, 44], [47, 41], [61, 42], [30, 44]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill={INK} />
      ))}
    </BigCat>
  ),

  tiger: () => (
    <BigCat coat="#f08a24" light="#fff4e0" thick>
      {[34, 44, 54, 64, 74].map((x) => (
        <path key={x} d={`M${x} 30 L${x + 3} 43`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      ))}
      <path d="M84 24 L88 28 M90 21 L91 26" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path d="M14 32 L18 34 M10 26 L15 26" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </BigCat>
  ),

  turtle: () => (
    <>
      <ellipse cx="28" cy="55" rx="11" ry="5" fill="#8fcf8f" transform="rotate(-25 28 55)" />
      <ellipse cx="74" cy="60" rx="21" ry="7" fill="#8fcf8f" transform="rotate(28 74 60)" />
      <ellipse cx="97" cy="40" rx="12" ry="8.5" fill="#8fcf8f" />
      <ellipse cx="56" cy="42" rx="31" ry="19" fill="#2f7f5f" />
      <ellipse cx="56" cy="40" rx="23" ry="13" fill="#5fb38a" />
      <path d="M44 30 L50 50 M56 27 L56 53 M68 30 L62 50" stroke="#2f7f5f" strokeWidth="2" />
      <Eye x={101} y={38} />
    </>
  ),

  toucan: () => (
    <>
      <rect x="22" y="56" width="26" height="8" rx="3" fill="#1e1e24" transform="rotate(28 34 60)" />
      <ellipse cx="52" cy="46" rx="19" ry="24" fill="#1e1e24" transform="rotate(18 52 46)" />
      <ellipse cx="46" cy="48" rx="10" ry="17" fill="#34343e" transform="rotate(22 46 48)" />
      <circle cx="66" cy="27" r="13" fill="#1e1e24" />
      <ellipse cx="68" cy="36" rx="10" ry="12" fill="#fff3b0" />
      <path d="M74 19 Q102 10 114 30 Q100 37 76 33 Z" fill="#ff9a1f" />
      <path d="M103 18 Q112 22 114 30 Q109 32 104 32 Z" fill="#d9352b" />
      <circle cx="68" cy="24" r="4" fill="#fff" />
      <Eye x={69} y={24} />
      <path d="M56 68 L56 75 M64 66 L64 73" stroke="#5a78b8" strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  polarbear: () => {
    const fur = { fill: '#fbfdff', stroke: '#b9c7d3', strokeWidth: 1.5 }
    return (
      <>
        <circle cx="22" cy="40" r="4.5" {...fur} />
        {[29, 42, 66, 78].map((x) => (
          <rect key={x} x={x} y="50" width="11" height="24" rx="5" {...fur} />
        ))}
        <ellipse cx="54" cy="44" rx="33" ry="18" {...fur} />
        <circle cx="86" cy="24" r="4.5" {...fur} />
        <circle cx="92" cy="35" r="13" {...fur} />
        <ellipse cx="103" cy="40" rx="8" ry="6" {...fur} />
        <circle cx="110" cy="39" r="2.6" fill={INK} />
        <Eye x={96} y={32} />
      </>
    )
  },

  eagle: () => (
    <>
      <polygon points="38,42 12,34 14,56 38,51" fill="#fff" />
      <path d="M42 46 Q44 6 88 8 Q72 26 72 46 Z" fill="#7a5236" />
      <ellipse cx="58" cy="47" rx="25" ry="10" fill="#5b3a24" />
      <circle cx="84" cy="41" r="10" fill="#fff" />
      <polygon points="92,37 107,43 92,47" fill="#f5b921" />
      <Eye x={87} y={39} />
      <path d="M56 56 L54 65 M64 56 L64 65" stroke="#f5b921" strokeWidth="3" strokeLinecap="round" />
    </>
  ),

  shark: () => (
    <>
      <polygon points="16,44 0,22 9,44 0,64" fill="#5f7f96" />
      <polygon points="48,30 62,6 72,32" fill="#5f7f96" />
      <polygon points="64,50 54,70 78,54" fill="#5f7f96" />
      <path d="M10 44 Q52 18 112 42 Q62 66 10 44 Z" fill="#6f8fa6" />
      <path d="M30 50 Q70 62 112 42 Q70 52 30 50 Z" fill="#e6eef3" />
      <path d="M76 36 L74 46 M81 36 L79 46 M86 37 L84 46" stroke="#4f6c82" strokeWidth="1.5" strokeLinecap="round" />
      <Eye x={96} y={39} />
    </>
  ),

  owl: () => (
    <>
      <polygon points="44,22 42,6 54,16" fill="#7a5a3a" />
      <polygon points="76,22 78,6 66,16" fill="#7a5a3a" />
      <ellipse cx="60" cy="44" rx="23" ry="29" fill="#8a6642" />
      <ellipse cx="40" cy="48" rx="7" ry="18" fill="#6f5133" />
      <ellipse cx="80" cy="48" rx="7" ry="18" fill="#6f5133" />
      <ellipse cx="60" cy="54" rx="14" ry="17" fill="#e0cba8" />
      <path d="M52 50 l3 3 l3 -3 M62 50 l3 3 l3 -3 M57 59 l3 3 l3 -3" fill="none" stroke="#8a6642" strokeWidth="1.5" />
      <circle cx="50" cy="31" r="9.5" fill="#f6e7c1" />
      <circle cx="70" cy="31" r="9.5" fill="#f6e7c1" />
      <Eye x={51} y={31} r={4.2} />
      <Eye x={71} y={31} r={4.2} />
      <polygon points="60,35 56,42 64,42" fill="#f5a623" />
      <path d="M52 72 L52 76 M68 72 L68 76" stroke="#f5a623" strokeWidth="4" strokeLinecap="round" />
    </>
  ),

  otter: () => (
    <>
      <polygon points="26,44 2,58 26,56" fill="#7a5236" />
      {[36, 46, 68, 77].map((x) => (
        <rect key={x} x={x} y="54" width="7" height="16" rx="3.5" fill="#63412a" />
      ))}
      <ellipse cx="54" cy="49" rx="32" ry="12" fill="#7a5236" />
      <ellipse cx="76" cy="54" rx="10" ry="7" fill="#d8bfa0" />
      <circle cx="86" cy="30" r="3.5" fill="#7a5236" />
      <circle cx="92" cy="40" r="11.5" fill="#7a5236" />
      <ellipse cx="99" cy="44" rx="7" ry="6" fill="#e6d3ba" />
      <circle cx="104" cy="42" r="2.3" fill={INK} />
      <Eye x={95} y={37} />
      <path d="M98 46 L110 44 M98 48 L110 50" stroke="#e6d3ba" strokeWidth="1" />
    </>
  ),

  whale: () => (
    <>
      <polygon points="16,44 0,26 8,44 0,60" fill="#3f5f7f" />
      <path d="M12 44 Q40 14 96 28 Q116 34 113 48 Q90 64 50 60 Q28 57 12 44 Z" fill="#3f5f7f" />
      <path d="M46 59 Q90 64 113 48 Q98 54 58 53 Z" fill="#e3ecf2" />
      <path d="M66 55 L96 53 M72 58 L98 56" stroke="#b9c9d6" strokeWidth="1.2" />
      <ellipse cx="62" cy="62" rx="19" ry="5" fill="#34506c" transform="rotate(24 62 62)" />
      <Eye x={98} y={41} />
    </>
  ),

  camel: () => {
    const coat = '#c9a06a'
    return (
      <>
        <path d="M29 42 Q20 50 23 62" fill="none" stroke={coat} strokeWidth="3" strokeLinecap="round" />
        {[34, 43, 67, 76].map((x) => (
          <rect key={x} x={x} y="50" width="6" height="26" rx="3" fill="#b58c58" />
        ))}
        <ellipse cx="46" cy="33" rx="11" ry="11" fill={coat} />
        <ellipse cx="66" cy="33" rx="11" ry="11" fill={coat} />
        <ellipse cx="56" cy="46" rx="29" ry="12" fill={coat} />
        <polygon points="76,48 85,18 95,20 90,50" fill={coat} />
        <circle cx="89" cy="12" r="3.2" fill={coat} />
        <ellipse cx="98" cy="19" rx="12" ry="7.5" fill={coat} />
        <circle cx="108" cy="18" r="1.6" fill={INK} />
        <Eye x={99} y={16} />
      </>
    )
  },

  penguin: () => (
    <>
      <ellipse cx="53" cy="75" rx="9" ry="3.5" fill="#f5a623" />
      <ellipse cx="68" cy="75" rx="9" ry="3.5" fill="#f5a623" />
      <ellipse cx="58" cy="47" rx="21" ry="28" fill="#23303d" />
      <ellipse cx="63" cy="51" rx="13" ry="21" fill="#fff" />
      <ellipse cx="44" cy="47" rx="6" ry="18" fill="#161f29" transform="rotate(10 44 47)" />
      <circle cx="62" cy="19" r="13.5" fill="#23303d" />
      <ellipse cx="67" cy="23" rx="6" ry="5.5" fill="#fff" />
      <polygon points="73,16 88,21 73,25" fill="#f5a623" />
      <circle cx="67" cy="16" r="3" fill="#fff" />
      <Eye x={68} y={16} r={1.7} />
    </>
  ),

  beaver: () => (
    <>
      <ellipse cx="17" cy="58" rx="16" ry="6.5" fill="#4a3524" />
      <path d="M8 55 L26 61 M8 61 L26 55 M17 52 L17 64" stroke="#63483a" strokeWidth="1.2" />
      <ellipse cx="44" cy="71" rx="10" ry="4" fill="#63412a" />
      <ellipse cx="72" cy="71" rx="8" ry="4" fill="#63412a" />
      <ellipse cx="54" cy="51" rx="29" ry="18" fill="#8a5a36" />
      <circle cx="82" cy="27" r="4.5" fill="#8a5a36" />
      <circle cx="88" cy="40" r="14" fill="#8a5a36" />
      <ellipse cx="97" cy="45" rx="8" ry="6.5" fill="#d8bfa0" />
      <rect x="97" y="49" width="6" height="6" rx="1" fill="#fff" stroke="#b9a48a" strokeWidth=".8" />
      <circle cx="103" cy="42" r="2.4" fill={INK} />
      <Eye x={92} y={36} />
    </>
  ),

  axolotl: () => (
    <>
      <polygon points="30,44 4,52 30,58" fill="#f28fb5" />
      {[[77, 38, 68, 22], [81, 36, 79, 19], [86, 36, 91, 21]].map(([x1, y1, x2, y2]) => (
        <path key={x2} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#e0558f" strokeWidth="4.5" strokeLinecap="round" />
      ))}
      <ellipse cx="40" cy="62" rx="4" ry="7" fill="#f28fb5" transform="rotate(20 40 62)" />
      <ellipse cx="66" cy="62" rx="4" ry="7" fill="#f28fb5" transform="rotate(-20 66 62)" />
      <ellipse cx="52" cy="51" rx="29" ry="10.5" fill="#f7a8c4" />
      <ellipse cx="90" cy="47" rx="16" ry="12.5" fill="#f7a8c4" />
      <Eye x={95} y={43} />
      <path d="M88 51 Q96 56 103 50" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),

  giraffe: () => {
    const coat = '#efc04f'
    return (
      <>
        <path d="M37 44 Q30 52 32 62" fill="none" stroke={coat} strokeWidth="3" strokeLinecap="round" />
        {[40, 48, 66, 74].map((x) => (
          <rect key={x} x={x} y="48" width="5" height="29" rx="2.5" fill={coat} />
        ))}
        <ellipse cx="58" cy="46" rx="23" ry="11" fill={coat} />
        <polygon points="68,46 86,9 95,12 81,50" fill={coat} />
        <path d="M90 6 L89 1 M95 7 L96 2" stroke="#8a5a2b" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="97" cy="12" rx="11.5" ry="6.5" fill={coat} />
        {[[46, 44], [56, 40], [66, 46], [52, 50], [75, 34], [80, 23], [72, 43], [86, 15]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#b5722e" />
        ))}
        <circle cx="106" cy="13" r="1.5" fill={INK} />
        <Eye x={98} y={10} r={1.8} />
      </>
    )
  },

  dolphin: () => (
    <>
      <polygon points="16,46 0,28 8,46 0,62" fill="#4f82ab" />
      <polygon points="52,27 66,7 70,30" fill="#4f82ab" />
      <polygon points="66,50 60,68 80,55" fill="#4f82ab" />
      <path d="M10 46 Q50 12 98 33 Q112 37 119 43 Q106 47 97 49 Q56 64 10 46 Z" fill="#5a8fb8" />
      <path d="M34 53 Q70 62 97 49 Q108 46 119 43 Q80 50 34 53 Z" fill="#e6eef3" />
      <path d="M100 44 Q108 46 114 43" fill="none" stroke="#3f6c92" strokeWidth="1.3" strokeLinecap="round" />
      <Eye x={93} y={38} />
    </>
  ),

  butterfly: () => {
    const wing = { fill: '#f28c28', stroke: INK, strokeWidth: 3.5 }
    return (
      <>
        <ellipse cx="46" cy="56" rx="17" ry="14" {...wing} />
        <ellipse cx="50" cy="29" rx="25" ry="20" {...wing} transform="rotate(-12 50 29)" />
        <path d="M34 24 L66 36 M40 16 L62 38 M36 54 L60 50" stroke={INK} strokeWidth="2" />
        {[[28, 22], [34, 12], [46, 9], [32, 62], [42, 68]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#fff" />
        ))}
        <ellipse cx="76" cy="46" rx="15" ry="4.5" fill={INK} />
        <circle cx="92" cy="44" r="5" fill={INK} />
        <path d="M94 40 Q98 28 106 28 M92 40 Q92 28 98 24" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      </>
    )
  },
}

/** `hidden` shows only the animal's shadow, for animals not met yet. */
export default function Animal({ id, label, hidden = false }) {
  return (
    <svg
      className={`animal${hidden ? ' animal-hidden' : ''}`}
      viewBox="0 0 120 80"
      role="img"
      aria-label={hidden ? 'An animal you have not met yet' : label}
    >
      {ART[id]()}
    </svg>
  )
}
