import { Link } from 'react-router'
import Section from '../ui/Section.jsx'
import { suggestHike } from '../../domain/hikeSuggestion.js'

// Пропозиція походу масивом для вершини, відкритої на сторінці.
function HikeSuggestion({ peaks, peakId }) {
  const hike = suggestHike(peaks, peakId)
  if (!hike) return null

  return (
    <Section id="hike" title={`Похід масивом: ${hike.massif}`}>
      <p>Вершини одного масиву, які можна поєднати в один похід:</p>
      <ol className="hike-list">
        {hike.stops.map((stop) => (
          <li key={stop.id}>
            <Link to={`/peaks/${encodeURIComponent(stop.id)}`}>{stop.name}</Link>
            <span className="meta"> · {stop.heightM} м</span>
          </li>
        ))}
      </ol>
      <p className="meta">
        Довжину й час маршруту між точками дає карта Mapy.com на сторінці кожної вершини.
      </p>
    </Section>
  )
}

export default HikeSuggestion
