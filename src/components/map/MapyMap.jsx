import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { attribution, logoUrl, tileUrl } from '../../services/mapyService.js'

// Карта Mapy.com на Leaflet. Компонент лише малює: центр, позначку вершини
// й лінію маршруту отримує через props. Leaflet керує DOM сам, тому
// карта створюється один раз, а зміни props застосовуються окремими ефектами.
// Вікно позначки: назва вершини й посилання на сайт Mapy.com.
function popupContent(label, pageUrl) {
  const box = document.createElement('div')
  const title = document.createElement('strong')
  title.textContent = label
  const link = document.createElement('a')
  link.href = pageUrl
  link.target = '_blank'
  link.rel = 'noreferrer'
  link.textContent = 'Відкрити на Mapy.com'
  link.style.display = 'block'
  box.append(title, link)
  return box
}

function MapyMap({ center, label, pageUrl, routePoints, onTileProblem }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const routeRef = useRef(null)
  const tileProblemRef = useRef(onTileProblem)

  useEffect(() => {
    tileProblemRef.current = onTileProblem
  })

  useEffect(() => {
    const map = L.map(containerRef.current, { minZoom: 6, maxZoom: 19 })
    const tiles = L.tileLayer(tileUrl, { minZoom: 6, maxZoom: 19, attribution }).addTo(map)
    // Кілька невдалих плиток поспіль: найчастіше проблема з ключем або дозволеними адресами.
    let failedTiles = 0
    tiles.on('tileerror', () => {
      failedTiles += 1
      if (failedTiles === 3) tileProblemRef.current?.()
    })

    const logo = L.control({ position: 'bottomleft' })
    logo.onAdd = () => {
      const link = L.DomUtil.create('a', 'mapy-logo')
      link.href = 'https://mapy.com/'
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.innerHTML = `<img src="${logoUrl}" alt="Mapy.com" width="80">`
      return link
    }
    logo.addTo(map)

    mapRef.current = map
    return () => {
      map.remove()
      mapRef.current = null
      markerRef.current = null
      routeRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const position = [center.lat, center.lon]
    if (markerRef.current) markerRef.current.remove()
    markerRef.current = L.circleMarker(position, {
      radius: 9,
      color: '#1f3d2b',
      weight: 3,
      fillColor: '#e0b84c',
      fillOpacity: 1,
    })
      .bindTooltip(label)
      .bindPopup(popupContent(label, pageUrl))
      .addTo(map)
    if (!routeRef.current) map.setView(position, 13)
  }, [center, label, pageUrl])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (routeRef.current) {
      routeRef.current.remove()
      routeRef.current = null
    }
    if (routePoints && routePoints.length > 0) {
      routeRef.current = L.polyline(routePoints, { color: '#b5472f', weight: 5 }).addTo(map)
      map.fitBounds(routeRef.current.getBounds(), { padding: [24, 24] })
    }
  }, [routePoints])

  return <div ref={containerRef} className="mapy-map" role="region" aria-label={`Карта: ${label}`} />
}

export default MapyMap
