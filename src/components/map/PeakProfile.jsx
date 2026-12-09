import { massifs } from '../../data/massifs.js'

const slotWidth = 52
const baseY = 250
const maxH = 150
const minHeightM = 1100
const maxHeightM = 2061

// Профіль вершин: трикутники, висота яких пропорційна висоті вершини.
// Вершини згруповано за масивами, під кожною групою — зелена смуга з назвою.
function PeakProfile({ peaks, activeId, onActive, onSelect }) {
  const groups = massifs
    .map((massif) => ({
      massif,
      items: peaks.filter((peak) => peak.massif === massif.name).sort((a, b) => b.heightM - a.heightM),
    }))
    .filter((group) => group.items.length > 0)

  const total = groups.reduce((sum, group) => sum + group.items.length, 0)
  const svgWidth = total * slotWidth + groups.length * 10 + 20
  const starts = []
  groups.reduce((position, group) => {
    starts.push(position)
    return position + group.items.length * slotWidth + 10
  }, 10)

  function triangleHeight(heightM) {
    return 30 + ((heightM - minHeightM) / (maxHeightM - minHeightM)) * (maxH - 30)
  }

  return (
    <section className="profile" aria-label="Профіль вершин за масивами">
      <h2 className="profile-title">Вершини за масивами</h2>
      <svg width={svgWidth} height={330} viewBox={`0 0 ${svgWidth} 330`}>
        <defs>
          <linearGradient id="rockFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#59635e" />
            <stop offset="100%" stopColor="#1b2126" />
          </linearGradient>
          <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8fb83a" />
            <stop offset="100%" stopColor="#3f6a24" />
          </linearGradient>
        </defs>
        {groups.map((group, groupIndex) => {
          const start = starts[groupIndex]
          const width = group.items.length * slotWidth
          return (
            <g key={group.massif.id}>
              {group.items.map((peak, index) => {
                const h = triangleHeight(peak.heightM)
                const cx = start + index * slotWidth + slotWidth / 2
                const half = slotWidth / 2 + 3
                const isActive = peak.id === activeId
                return (
                  <g
                    key={peak.id}
                    className={isActive ? 'profile-peak active' : 'profile-peak'}
                    role="button"
                    tabIndex={0}
                    aria-label={`${peak.name}, ${peak.heightM} м`}
                    onMouseEnter={() => onActive(peak.id)}
                    onMouseLeave={() => onActive(null)}
                    onFocus={() => onActive(peak.id)}
                    onBlur={() => onActive(null)}
                    onClick={() => onSelect(peak.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onSelect(peak.id)
                      }
                    }}
                  >
                    <polygon points={`${cx},${baseY - h} ${cx + half},${baseY} ${cx - half},${baseY}`} />
                    <polygon
                      className="cap"
                      points={`${cx},${baseY - h} ${cx + half * 0.25},${baseY - h + h * 0.2} ${cx - half * 0.25},${baseY - h + h * 0.2}`}
                    />
                    <text className="profile-height" x={cx} y={baseY - h - 6}>{peak.heightM}</text>
                    <text
                      className="profile-name"
                      transform={`translate(${cx + 4} ${baseY - 8}) rotate(-90)`}
                    >
                      {peak.name}
                    </text>
                  </g>
                )
              })}
              <rect className="profile-band" x={start} y={baseY + 6} width={width} height={34} rx="6" aria-hidden="true" />
              <text className="profile-band-label" x={start + width / 2} y={baseY + 27} aria-hidden="true">
                {width < 130 ? group.massif.n : `${group.massif.n}. ${group.massif.name}`}
              </text>
            </g>
          )
        })}
      </svg>
    </section>
  )
}

export default PeakProfile
