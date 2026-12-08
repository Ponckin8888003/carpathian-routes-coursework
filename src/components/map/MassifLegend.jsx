import { massifGroups, massifs } from '../../data/massifs.js'

// Масиви, згруповані за фізико-географічними областями Карпат.
// Номери збігаються з позначками на схемі.
function MassifLegend() {
  return (
    <section className="massif-legend" aria-label="Масиви">
      <h2>Масиви</h2>
      <div className="legend-groups">
        {massifGroups.map((group) => (
          <div key={group}>
            <h3>{group}</h3>
            <ul>
              {massifs
                .filter((massif) => massif.group === group)
                .map((massif) => (
                  <li key={massif.id}>
                    <span className="massif-num" aria-hidden="true">{massif.n}</span>
                    <span>{massif.name}</span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default MassifLegend
