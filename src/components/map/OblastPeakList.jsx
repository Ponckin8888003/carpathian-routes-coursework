import { Link } from 'react-router'
import { peaksByOblast } from '../../data/peaks.js'

// Вершини за областями. Наведення синхронне зі схемою.
function OblastPeakList({ onActive }) {
  return (
    <section className="oblast-lists" aria-label="Вершини за областями">
      {peaksByOblast.map(({ oblast, peaks }) => (
        <div key={oblast.id} className="oblast-list">
          <h2>{oblast.name}</h2>
          <ul>
            {peaks.map((peak) => (
              <li key={peak.id}>
                <Link
                  to={`/peaks/${encodeURIComponent(peak.id)}`}
                  onMouseEnter={() => onActive(peak.id)}
                  onMouseLeave={() => onActive(null)}
                  onFocus={() => onActive(peak.id)}
                  onBlur={() => onActive(null)}
                >
                  {`${peak.name}, ${peak.heightM} м`}
                </Link>
                <span className="meta">{peak.massif}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

export default OblastPeakList
