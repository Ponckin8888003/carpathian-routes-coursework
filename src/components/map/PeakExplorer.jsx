import { useState } from 'react'
import SketchMap from './SketchMap.jsx'
import PeakProfile from './PeakProfile.jsx'
import PeakInfoCard from './PeakInfoCard.jsx'
import MassifLegend from './MassifLegend.jsx'
import OblastPeakList from './OblastPeakList.jsx'

// Головний огляд: схема, картка вершини, профіль, списки за областями.
// hoverId — вершина під курсором, selectedId — вершина, на яку клікнули.
// Картка показує вершину під курсором, а коли курсор пішов — вибрану.
// Клік лише вибирає вершину; на сторінку вершини веде посилання в картці.
// Так на сенсорних екранах дотик не відкриває нову сторінку одразу.
function PeakExplorer({ peaks }) {
  const [hoverId, setHoverId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const activeId = hoverId ?? selectedId
  const active = peaks.find((peak) => peak.id === activeId) ?? null

  return (
    <div className="explorer">
      <div className="sketch-layout">
        <div className="map-scroll">
          <SketchMap
            peaks={peaks}
            activeId={activeId}
            onActive={setHoverId}
            onSelect={setSelectedId}
          />
        </div>
        <PeakInfoCard peak={active} />
      </div>
      <PeakProfile
        peaks={peaks}
        activeId={activeId}
        onActive={setHoverId}
        onSelect={setSelectedId}
      />
      <OblastPeakList onActive={setHoverId} />
      <MassifLegend />
    </div>
  )
}

export default PeakExplorer
