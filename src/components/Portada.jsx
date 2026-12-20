// Ilustraciones originales dibujadas en SVG. Cada lomo y título se compone con los datos de la obra.
const paletas = {
  mariposa: ['#e2ece2', '#084940', '#f8db86'],
  dunas: ['#f6e6d7', '#ae4622', '#ffe4a3'],
  casa: ['#e2e9f3', '#152c50', '#f3d7ae'],
  planeta: ['#eee8da', '#f8e6b5', '#354269'],
  ojo: ['#f4e1dd', '#ac3530', '#fff0d9'],
  tren: ['#e1ecee', '#153e50', '#efe8c2'],
  monte: ['#e9ecdb', '#354731', '#ffe5a2'],
  luna: ['#eee3eb', '#502d49', '#f7d6b0'],
}

function Ilustracion({ tipo }) {
  switch (tipo) {
    case 'mariposa':
      return (
        <>
          {[0, 1, 2, 3, 4].map((n) => (
            <path
              key={n}
              d="M0 90Q5 52 46 41Q39 70 0 90M100 86Q96 54 62 51Q72 78 100 86"
              transform={`translate(0 ${n * -10})`}
              fill={n % 2 ? '#187564' : '#2b9071'}
            />
          ))}
          <path
            d="M51 47C28-4 4 15 26 38L39 43Q18 52 36 64Q48 64 51 49Q59 68 68 63Q83 52 63 43C100 35 83-9 51 47"
            fill="currentColor"
          />
          <path
            d="M51 55V37M51 44L30 26M51 44L71 26M51 47L35 56M51 47L67 56"
            stroke="#9a6d28"
            strokeWidth="1.3"
          />
        </>
      )
    case 'dunas':
      return (
        <>
          <circle cx="63" cy="26" r="23" fill="#ffd387" />
          <path d="M0 51Q79 50 100 5V85H0" fill="#ed823e" />
          <path d="M0 19Q38 57 100 56V87H0" fill="#783325" />
          <path d="M0 80Q40 38 100 53L100 95H0" fill="#da6733" />
          <path d="M0 89Q48 51 100 68V95H0" fill="#562a22" />
          <path d="M51 59v-9l-3 9z" fill="#502620" />
        </>
      )
    case 'casa':
      return (
        <>
          <circle cx="55" cy="32" r="26" fill="#f3d7ae" />
          <path
            d="M18 86V41L33 28L42 37V24L56 9L69 24V40L77 35L90 50V86"
            fill="#32547b"
            stroke="#132541"
            strokeWidth="3"
          />
          {[30, 47, 63, 78].map((x) => (
            <path key={x} d={`M${x} 51v9m0 6v9`} stroke="currentColor" strokeWidth="5" />
          ))}
          <path d="M53 26V39" stroke="currentColor" strokeWidth="6" />
          <path d="M1 88L9 22L25 90M75 87L94 18L107 89" fill="#0c1f3b" />
        </>
      )
    case 'planeta':
      return (
        <>
          <g fill="currentColor">
            <circle cx="77" cy="13" r="6" />
            <path d="M29 0l2 7 7 1-6 4 1 7-5-5-6 4 2-7-5-5 7 1Z" />
          </g>
          <circle cx="51" cy="80" r="38" fill="#6088a0" />
          <path d="M21 57Q45 49 58 65L79 56L91 76L13 84Z" fill="#356878" />
          <circle cx="50" cy="23" r="7" fill="#bf7331" />
          <path d="M50 27L41 43H59L52 27" fill="#1c5847" />
          <path d="M46 28Q27 21 17 29Q23 33 46 30" fill="#c95b3b" />
        </>
      )
    case 'ojo':
      return (
        <>
          <path d="M-6 40Q52-24 106 40Q56 95-6 40" fill="currentColor" />
          <circle cx="52" cy="39" r="24" fill="#302426" />
          <circle cx="56" cy="35" r="8" fill="#ffe0b8" />
        </>
      )
    case 'tren':
      return (
        <>
          <path d="M0 61L38 0H67L100 64V83H0" fill="#367286" />
          <path d="M25 84L50 42L78 84M0 74H100M0 64H100" stroke="currentColor" strokeWidth="3" />
          <rect x="31" y="15" width="40" height="44" rx="12" fill="#ad5136" />
          <path d="M37 28H65" stroke="#fee5aa" strokeWidth="10" />
          <circle cx="51" cy="46" r="6" fill="currentColor" />
        </>
      )
    case 'monte':
      return (
        <>
          <circle cx="56" cy="33" r="30" fill="#eab960" />
          <path d="M0 58L21 27L34 48L56 11L72 45L89 30L100 58V86H0" fill="#648162" />
          <path d="M0 68L36 40L58 62L84 51L100 59V86H0" fill="#193d33" />
          <path d="M18 78L54 60L47 72L79 62" stroke="currentColor" fill="none" />
        </>
      )
    default:
      return (
        <>
          <circle cx="53" cy="32" r="28" fill="currentColor" />
          <circle cx="65" cy="21" r="26" fill="#502d49" />
          {[0, 1, 2, 3].map((n) => (
            <path key={n} d={`M0 ${55 + 8 * n}q25-8 50 0t50 0`} stroke="currentColor" fill="none" />
          ))}
        </>
      )
  }
}

export function Portada({ libro }) {
  const [base, fondo, tinta] = paletas[libro.portada] ?? paletas.luna
  return (
    <div className="lienzo" style={{ backgroundColor: base }} aria-hidden="true">
      <div className="portada" style={{ backgroundColor: fondo, color: tinta }}>
        <span className="autor-portada">{libro.autor}</span>
        <span
          className="titulo-portada"
          style={{
            fontSize:
              libro.titulo.length > 27 ? '0.66em' : libro.titulo.length > 12 ? '0.95em' : '1.25em',
          }}
        >
          {libro.titulo}
        </span>
        <svg viewBox="0 0 100 81" className="absolute inset-x-0 bottom-0 w-full">
          <Ilustracion tipo={libro.portada} />
        </svg>
      </div>
    </div>
  )
}
