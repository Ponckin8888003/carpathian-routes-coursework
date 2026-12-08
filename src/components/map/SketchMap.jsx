import { massifs } from '../../data/massifs.js'
import { cities, mapSize, oblasts, project, regionPaths, riverPaths } from '../../data/geo.js'

// Радіус позначки залежить від висоти: від 6 до 11 пікселів.
function markerSize(heightM) {
  return 6 + ((heightM - 1200) / (2061 - 1200)) * 5
}

// Зона масиву: неправильний замкнений контур навколо центру, повернутий
// уздовж хребта. Нерівність радіуса задає проста формула від номера точки.
function zonePath(massif) {
  const angle = (massif.angle * Math.PI) / 180
  const count = 14
  const points = []
  for (let i = 0; i < count; i += 1) {
    const t = (i / count) * Math.PI * 2
    const wobble = 1 + 0.16 * Math.sin(i * 2.7 + massif.n * 1.3)
    const ex = Math.cos(t) * massif.rx * wobble
    const ey = Math.sin(t) * massif.ry * wobble
    points.push([
      massif.x + ex * Math.cos(angle) - ey * Math.sin(angle),
      massif.y + ex * Math.sin(angle) + ey * Math.cos(angle),
    ])
  }
  return `${points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')} Z`
}

// Схематична карта: контури областей, зони масивів і вершини.
// activeId, onActive і onSelect керує батьківський компонент, щоб схема,
// профіль і список підсвічували одну й ту саму вершину. Клік або Enter
// вибирає вершину.
function SketchMap({ peaks, activeId, onActive, onSelect }) {
  return (
    <svg
      className="sketch-map"
      viewBox={`0 0 ${mapSize.width} ${mapSize.height}`}
      role="group"
      aria-label="Схематична карта вершин Українських Карпат"
    >
      <defs>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" className="sketch-dot" />
        </pattern>
        <linearGradient id="oblastFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8e989a" />
          <stop offset="100%" stopColor="#4d575c" />
        </linearGradient>
      </defs>
      <rect width={mapSize.width} height={mapSize.height} fill="url(#dots)" aria-hidden="true" />
      <g aria-hidden="true">
        <path className="sketch-belt" d={regionPaths.belt} />
        {oblasts.map((oblast) => (
          <path key={oblast.id} className={`sketch-oblast sketch-oblast-${oblast.id}`} d={regionPaths.oblasts[oblast.id]} />
        ))}
        {regionPaths.borders.map((d) => (
          <path key={d} className="sketch-border" d={d} />
        ))}
        {oblasts.map((oblast) => {
          const { x, y } = project(...oblast.labelAt)
          return (
            <text key={oblast.id} className="sketch-oblast-label" x={x} y={y}>
              {oblast.short.toUpperCase()}
            </text>
          )
        })}
        {riverPaths.map((river) => (
          <path key={river.name} className="sketch-river" d={river.d} />
        ))}
        {cities.map((city) => {
          const { x, y } = project(...city.at)
          return (
            <g key={city.name} className="sketch-city">
              <circle cx={x} cy={y} r="3.5" />
              <text x={x + 8} y={y + 4}>{city.name}</text>
            </g>
          )
        })}
        {massifs.map((massif) => (
          <g key={massif.id}>
            <path className="sketch-zone" d={zonePath(massif)} />
            <g className="sketch-massif-badge" transform={`translate(${massif.x} ${massif.y})`}>
              <circle r="11" />
              <text>{massif.n}</text>
            </g>
          </g>
        ))}
      </g>
      {peaks.map((peak) => {
        const size = markerSize(peak.heightM)
        const isActive = peak.id === activeId
        return (
          <g
            key={peak.id}
            className={isActive ? 'sketch-peak active' : 'sketch-peak'}
            role="button"
            tabIndex={0}
            aria-label={`${peak.name}, ${peak.heightM} м`}
            transform={`translate(${peak.x} ${peak.y})`}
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
            <circle className="sketch-hit" r="16" />
            <polygon points={`0,${-size} ${size},${size * 0.7} ${-size},${size * 0.7}`} />
          </g>
        )
      })}
      <g className="sketch-names" aria-hidden="true">
        {peaks
          .filter((peak) => peak.id === activeId || peak.heightM >= 2050)
          .map((peak) => (
            <text key={peak.id} className="sketch-peak-name" x={peak.x} y={peak.y - markerSize(peak.heightM) - 8}>
              {peak.name}
            </text>
          ))}
      </g>
    </svg>
  )
}

export default SketchMap
