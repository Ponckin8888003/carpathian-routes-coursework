// Географія схеми. Координати — [довгота, широта] у градусах.
// Контури намальовано вручну за орієнтовними координатами, тому вони
// передають форму регіону, але не є точними межами. Для точних меж
// підставте GeoJSON областей у масиви belt, lvivBorder, zakBorder.
const COS_LAT = 0.662 // cos(48.5°): стиснення довготи
const SCALE = 630 // пікселів на градус широти
const LON0 = 22.0
const LAT0 = 49.55
const PAD = 24

export const mapSize = { width: 1520, height: 1070 }

export function project(lon, lat) {
  return {
    x: Math.round((lon - LON0) * COS_LAT * SCALE + PAD),
    y: Math.round((LAT0 - lat) * SCALE + PAD),
  }
}

// Зовнішній контур пояса Карпат у трьох областях (за годинниковою стрілкою).
export const belt = [
  [22.9, 49.48], [23.25, 49.45], [23.6, 49.4], [23.85, 49.36], [24.0, 49.33],
  [24.4, 49.4], [24.9, 49.32], [25.3, 49.05], [25.55, 48.6], [25.4, 48.25],
  [25.05, 48.05], [24.78, 47.97], [24.1, 47.94], [23.55, 47.97], [22.9, 47.95],
  [22.65, 48.12], [22.4, 48.3], [22.15, 48.38], [22.17, 48.56], [22.3, 48.8],
  [22.45, 48.98], [22.56, 49.09], [22.75, 49.22],
]
// Межа Львівської та Закарпатської областей (від польсько-словацького кута до трійного стику).
export const lvivZakBorder = [[22.56, 49.09], [22.95, 49.03], [23.3, 48.92], [23.62, 48.8]]
// Межа Львівської та Івано-Франківської областей (від стику до зовнішнього контуру).
export const lvivIfBorder = [[23.62, 48.8], [23.8, 49.0], [24.0, 49.33]]
// Межа Закарпатської та Івано-Франківської областей (хребти до Чорногори).
export const zakIfBorder = [
  [23.62, 48.8], [23.78, 48.62], [24.0, 48.48], [24.25, 48.3],
  [24.4, 48.2], [24.5, 48.16], [24.62, 48.05], [24.78, 47.97],
]

const toPath = (points) =>
  points.map(([lon, lat], i) => {
    const { x, y } = project(lon, lat)
    return `${i === 0 ? 'M' : 'L'}${x} ${y}`
  }).join(' ')

const closed = (points) => `${toPath(points)} Z`

export const oblastPolygons = {
  lviv: [
    ...belt.slice(0, 5),
    ...[...lvivIfBorder].reverse().slice(1),
    ...[...lvivZakBorder].reverse().slice(1),
    belt[22],
  ],
  if: [
    ...belt.slice(4, 12),
    ...[...zakIfBorder].reverse().slice(1),
    ...lvivIfBorder.slice(1, 2),
  ],
  zak: [
    ...lvivZakBorder,
    ...zakIfBorder.slice(1),
    ...belt.slice(12, 22),
  ],
}

// Орієнтовні положення міст і ріки для орієнтації на схемі: [довгота, широта].
export const cities = [
  { name: 'Ужгород', at: [22.3, 48.62] },
  { name: 'Мукачево', at: [22.72, 48.44] },
  { name: 'Хуст', at: [23.3, 48.18] },
  { name: 'Рахів', at: [24.2, 48.05] },
  { name: 'Сколе', at: [23.51, 49.03] },
  { name: 'Яремче', at: [24.55, 48.45] },
  { name: 'Верховина', at: [24.82, 48.15] },
  { name: 'Косів', at: [25.09, 48.31] },
  { name: 'Івано-Франківськ', at: [24.71, 48.92] },
]

export const rivers = [
  { name: 'Тиса', points: [[24.25, 48.05], [23.9, 47.97], [23.3, 47.97], [22.9, 48.1], [22.75, 48.2]] },
  { name: 'Прут', points: [[24.5, 48.17], [24.52, 48.32], [24.58, 48.45], [24.8, 48.52], [25.1, 48.55]] },
]

export const oblasts = [
  { id: 'zak', name: 'Закарпатська область', short: 'Закарпатська', labelAt: [23.55, 48.28] },
  { id: 'if', name: 'Івано-Франківська область', short: 'Ів.-Франківська', labelAt: [24.55, 48.68] },
  { id: 'lviv', name: 'Львівська область', short: 'Львівська', labelAt: [23.15, 49.38] },
]

export const riverPaths = rivers.map((river) => ({ name: river.name, d: toPath(river.points) }))

export const regionPaths = {
  belt: closed(belt),
  oblasts: Object.fromEntries(Object.entries(oblastPolygons).map(([id, pts]) => [id, closed(pts)])),
  borders: [toPath(lvivZakBorder), toPath(lvivIfBorder), toPath(zakIfBorder)],
}

function inside(polygon, lon, lat) {
  let result = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      result = !result
    }
  }
  return result
}

export function oblastAt(lon, lat) {
  for (const oblast of oblasts) {
    if (inside(oblastPolygons[oblast.id], lon, lat)) return oblast
  }
  return null
}
