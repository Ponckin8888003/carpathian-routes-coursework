import { ServiceError } from './ServiceError.js'

// Клієнт REST API Mapy.com: плитки карти, пошук місця, пішохідний маршрут.
// Ключ VITE_MAPY_API_KEY потрапляє в клієнтську збірку, тому в панелі Mapy.com
// його обмежують за адресою сайту (див. README).
const baseUrl = 'https://api.mapy.com'

export const mapyKey = import.meta.env.VITE_MAPY_API_KEY ?? ''
export const hasMapyKey = mapyKey !== ''

export const tileUrl = `${baseUrl}/v1/maptiles/outdoor/256/{z}/{x}/{y}?apikey=${mapyKey}`
export const logoUrl = `${baseUrl}/img/api/logo.svg`
export const attribution =
  '<a href="https://api.mapy.com/copyright" target="_blank" rel="noreferrer">© Seznam.cz a.s. та інші</a>'

async function getJson(path, params, signal) {
  if (!hasMapyKey) {
    throw new ServiceError('Не задано ключ Mapy.com (VITE_MAPY_API_KEY).', {
      code: 'NO_KEY',
    })
  }
  const query = new URLSearchParams({ ...params, apikey: mapyKey })
  let response
  try {
    response = await fetch(`${baseUrl}${path}?${query}`, { signal })
  } catch (error) {
    if (error?.name === 'AbortError') throw error
    throw new ServiceError('Немає зв’язку з Mapy.com.', { code: 'NETWORK' })
  }
  if (!response.ok) {
    throw new ServiceError('Mapy.com відхилив запит. Перевірте ключ і дані.', {
      code: 'HTTP',
      status: response.status,
    })
  }
  return response.json()
}

// Повертає { name, lat, lon } першого результату або null.
export async function geocodePlace(text, signal) {
  const data = await getJson(
    '/v1/geocode',
    { query: text, lang: 'uk', limit: '1' },
    signal,
  )
  const item = data?.items?.[0]
  if (!item?.position) return null
  return { name: item.name, lat: item.position.lat, lon: item.position.lon }
}

// Межі Українських Карпат: результат пошуку поза ними відкидається, щоб
// не взяти однойменне місце з іншого регіону.
const carpathians = { west: 22.0, south: 47.9, east: 25.7, north: 49.6 }

function inCarpathians(position) {
  return (
    position.lon >= carpathians.west &&
    position.lon <= carpathians.east &&
    position.lat >= carpathians.south &&
    position.lat <= carpathians.north
  )
}

const latinLetters = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ye', ж: 'zh', з: 'z',
  и: 'y', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p',
  р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'shch', ь: '', ю: 'yu', я: 'ya', '’': '', "'": '',
}

// Латинська транслітерація назви: Mapy.com часто має англомовну назву вершини.
export function transliterate(text) {
  const latin = [...text.toLowerCase()].map((letter) => latinLetters[letter] ?? letter).join('')
  return latin.replace(/(^|\s)\S/g, (match) => match.toUpperCase())
}

// Запити для пошуку вершини: назва, «назва гора», транслітерація.
export function peakQueries(name) {
  return [name, `${name} гора`, transliterate(name)]
}

// Шукає вершину за кількома запитами й бере перший збіг у межах Карпат.
// Повертає { name, lat, lon } або null.
export async function findPeakPlace(queries, signal) {
  for (const query of queries) {
    const data = await getJson('/v1/geocode', { query, lang: 'uk', limit: '10' }, signal)
    const items = Array.isArray(data?.items) ? data.items : []
    const item = items.find((entry) => entry?.position && inCarpathians(entry.position))
    if (item) {
      return { name: item.name, lat: item.position.lat, lon: item.position.lon }
    }
  }
  return null
}

// Посилання на сайт Mapy.com: точка на туристичній карті або пошук за назвою.
export function mapyPageUrl(place) {
  const { lat, lon } = place
  return `https://mapy.com/uk/turisticka?x=${lon}&y=${lat}&z=15&source=coor&id=${lon}%2C${lat}`
}

export function mapySearchUrl(name) {
  return `https://mapy.com/uk/turisticka?q=${encodeURIComponent(name)}`
}

// Пішохідний маршрут між двома точками { lat, lon }.
// Mapy.com приймає координати як «довгота,широта» й повертає GeoJSON із
// парами [довгота, широта]; для карти їх міняємо місцями.
export async function planHikingRoute(from, to, signal) {
  const data = await getJson(
    '/v1/routing/route',
    {
      start: `${from.lon},${from.lat}`,
      end: `${to.lon},${to.lat}`,
      routeType: 'foot_hiking',
      format: 'geojson',
    },
    signal,
  )
  const coordinates = data?.geometry?.geometry?.coordinates
  if (!Array.isArray(coordinates) || coordinates.length === 0) {
    throw new ServiceError('Mapy.com не повернув маршрут.', { code: 'EMPTY' })
  }
  return {
    lengthM: data.length,
    durationS: data.duration,
    points: coordinates.map(([lon, lat]) => [lat, lon]),
  }
}

export function formatDistance(meters) {
  return `${(meters / 1000).toFixed(1).replace('.', ',')} км`
}

export function formatDuration(seconds) {
  const totalMinutes = Math.round(seconds / 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours} год ${String(minutes).padStart(2, '0')} хв`
}
