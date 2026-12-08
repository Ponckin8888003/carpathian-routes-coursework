import { Link } from 'react-router'
import RoutesBadge from '../peaks/RoutesBadge.jsx'

// Інформація про вершину під схемою. peak === null — підказка.
function PeakInfoCard({ peak }) {
  if (!peak) {
    return (
      <div className="peak-info peak-info-empty" aria-live="polite">
        <p>Наведіть курсор або виберіть вершину на схемі, щоб побачити відомості про неї. Клік закріплює вершину в цій картці.</p>
      </div>
    )
  }

  return (
    <div className="peak-info" aria-live="polite">
      <h2>{peak.name}</h2>
      <p className="peak-info-height">{peak.heightM} м</p>
      <p className="meta">
        {peak.massif} · {peak.oblast}
      </p>
      <p>{peak.description}</p>
      <p>
        <RoutesBadge hasRoutes={peak.hasRoutes} />
      </p>
      <p className="peak-info-links">
        <Link to={`/peaks/${encodeURIComponent(peak.id)}`}>Відкрити сторінку вершини</Link>
        <Link to={`/plans/new?${new URLSearchParams({ peakId: peak.id })}`}>
          Запланувати похід
        </Link>
      </p>
    </div>
  )
}

export default PeakInfoCard
