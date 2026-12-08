import { lazy, Suspense, useMemo, useRef, useState } from 'react'
import Section from '../ui/Section.jsx'
import AppButton from '../ui/AppButton.jsx'
import FormField from '../ui/FormField.jsx'
import useGeocodedPlace from '../../hooks/useGeocodedPlace.js'
import {
  formatDistance,
  formatDuration,
  geocodePlace,
  hasMapyKey,
  mapyPageUrl,
  mapySearchUrl,
  planHikingRoute,
} from '../../services/mapyService.js'
import { errorMessage } from '../../services/ServiceError.js'

// Leaflet завантажується лише тоді, коли карта справді потрібна.
const MapyMap = lazy(() => import('./MapyMap.jsx'))

function PeakMapSection({ peak }) {
  if (!hasMapyKey) {
    return (
      <Section id="map" title="Карта й маршрут">
        <p className="state-panel">
          Щоб побачити карту Mapy.com і побудувати маршрут, додайте ключ у файл{' '}
          <code>.env.local</code>: <code>VITE_MAPY_API_KEY=…</code> і перезапустіть сервер.
        </p>
      </Section>
    )
  }
  return <PeakMapContent key={peak.id} peak={peak} />
}

function PeakMapContent({ peak }) {
  // Точні координати з peakCoords.js, якщо вони там є; інакше пошук у Mapy.com.
  const hasOwnPlace = peak.lat !== undefined
  const geo = useGeocodedPlace(peak.name, !hasOwnPlace)
  const ownLat = peak.lat
  const ownLon = peak.lon
  const place = useMemo(
    () => (hasOwnPlace ? { name: peak.name, lat: ownLat, lon: ownLon } : geo.place),
    [hasOwnPlace, peak.name, ownLat, ownLon, geo.place],
  )
  const [tileProblem, setTileProblem] = useState(false)
  const [startText, setStartText] = useState('')
  const [route, setRoute] = useState(null)
  const [routeStatus, setRouteStatus] = useState({ kind: 'idle' })
  const controllerRef = useRef(null)

  async function handleRoute(event) {
    event.preventDefault()
    const text = startText.trim()
    if (text === '' || !place) return
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setRouteStatus({ kind: 'loading' })
    try {
      const start = await geocodePlace(`${text}, Україна`, controller.signal)
      if (!start) {
        setRoute(null)
        setRouteStatus({ kind: 'error', message: 'Початкове місце не знайдено.' })
        return
      }
      const result = await planHikingRoute(start, place, controller.signal)
      setRoute(result)
      setRouteStatus({ kind: 'done' })
    } catch (error) {
      if (error?.name === 'AbortError') return
      setRoute(null)
      setRouteStatus({ kind: 'error', message: errorMessage(error) })
    }
  }

  return (
    <Section id="map" title="Карта й маршрут">
      {geo.status === 'loading' && <p role="status">Шукаємо вершину на карті…</p>}
      {geo.status === 'error' && <p role="alert">{geo.message}</p>}
      {geo.status === 'notfound' && (
        <p className="state-note">
          Mapy.com не знайшов вершину «{peak.name}» за назвою.{' '}
          <a href={mapySearchUrl(peak.name)} target="_blank" rel="noreferrer">
            Шукати на сайті Mapy.com
          </a>
        </p>
      )}
      {tileProblem && (
        <p className="state-note" role="alert">
          Mapy.com не віддає плитки карти. Перевірте ключ і дозволені адреси
          (localhost та адресу сайту) у кабінеті розробника Mapy.com.
        </p>
      )}
      {place && (
        <>
          <Suspense fallback={<p role="status">Завантажуємо карту…</p>}>
            <MapyMap
              center={place}
              label={peak.name}
              pageUrl={mapyPageUrl(place)}
              routePoints={route?.points}
              onTileProblem={() => setTileProblem(true)}
            />
          </Suspense>
          <p>
            <a href={mapyPageUrl(place)} target="_blank" rel="noreferrer">
              Відкрити «{peak.name}» на сайті Mapy.com
            </a>
          </p>
          <form className="route-form" onSubmit={handleRoute} noValidate>
            <FormField id="route-start" label="Звідки йти (населений пункт або урочище)">
              <input
                id="route-start"
                value={startText}
                placeholder="Наприклад: Ворохта"
                onChange={(event) => setStartText(event.target.value)}
              />
            </FormField>
            <AppButton type="submit" disabled={routeStatus.kind === 'loading'}>
              Побудувати пішохідний маршрут
            </AppButton>
          </form>
          <div aria-live="polite">
            {routeStatus.kind === 'loading' && <p>Будуємо маршрут…</p>}
            {routeStatus.kind === 'error' && (
              <p className="field-error">{routeStatus.message}</p>
            )}
            {routeStatus.kind === 'done' && route && (
              <p className="result-count">
                Довжина: {formatDistance(route.lengthM)} · орієнтовний час:{' '}
                {formatDuration(route.durationS)}
              </p>
            )}
          </div>
        </>
      )}
    </Section>
  )
}

export default PeakMapSection
