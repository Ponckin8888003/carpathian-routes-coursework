import { findMassif } from './massifs.js'
import { oblasts } from './geo.js'
import { peakCoords } from './peakCoords.js'

// Вершини Українських Карпат. Висоти взято з відкритого довідника
// (karpaty.rocks, vpohid.com.ua) і збігаються з даними Вікіпедії для головних вершин.
// Перед захистом звірте значення з картою «Українські Карпати».
// Це добірка популярних вершин, а не повний список 100: надійного джерела з координатами не знайдено.
// Щоб додати вершину, допишіть рядок у `rows`: [id, назва, висота, масив].
const rows = [
  ['hoverla', 'Говерла', 2061, 'Чорногора'],
  ['brebeneskul', 'Бребенескул', 2035, 'Чорногора'],
  ['pip-ivan-chornohirskyi', 'Піп Іван Чорногірський', 2028, 'Чорногора'],
  ['petros', 'Петрос', 2020, 'Чорногора'],
  ['hutyn-tomnatyk', 'Гутин Томнатик', 2016, 'Чорногора'],
  ['rebra', 'Ребра', 2001, 'Чорногора'],
  ['menchul', 'Менчул', 1998, 'Чорногора'],
  ['turkul', 'Туркул', 1933, 'Чорногора'],
  ['vukhatyi-kamin', 'Вухатий Камінь', 1864, 'Чорногора'],
  ['shpytsi', 'Шпиці', 1863, 'Чорногора'],
  ['petrosul', 'Петросул', 1855, 'Чорногора'],
  ['breskul', 'Брескул', 1911, 'Чорногора'],
  ['smotrych', 'Смотрич', 1898, 'Чорногора'],
  ['dzembronia', 'Дземброня', 1877, 'Чорногора'],
  ['sheshul', 'Шешул', 1726, 'Чорногора'],
  ['kukul', 'Кукул', 1539, 'Чорногора'],
  ['pip-ivan-marmaroskyi', 'Піп Іван Мармароський', 1936, 'Мармароси'],
  ['blyznytsia', 'Близниця', 1883, 'Свидовець'],
  ['stih', 'Стіг', 1704, 'Свидовець'],
  ['syvulia', 'Сивуля', 1836, 'Ґорґани'],
  ['vysoka', 'Висока', 1803, 'Ґорґани'],
  ['dovbushanka', 'Довбушанка', 1754, 'Ґорґани'],
  ['grofa', 'Грофа', 1748, 'Ґорґани'],
  ['nehrovets', 'Негровець', 1707, 'Ґорґани'],
  ['petros-horhanskyi', 'Петрос Горганський', 1702, 'Ґорґани'],
  ['synyak', 'Синяк', 1665, 'Ґорґани'],
  ['kamianka', 'Кам’янка', 1578, 'Ґорґани'],
  ['khomyak', 'Хом’як', 1542, 'Ґорґани'],
  ['stiy', 'Стій', 1681, 'Боржава'],
  ['velykyi-verkh', 'Великий Верх', 1598, 'Боржава'],
  ['hemba', 'Гемба', 1491, 'Боржава'],
  ['polonyna-runa', 'Полонина Руна', 1479, 'Полонина Руна'],
  ['pikuy', 'Пікуй', 1408, 'Вододільний хребет'],
  ['parashka', 'Парашка', 1268, 'Сколівські Бескиди'],
  ['magura', 'Маґура', 1362, 'Сколівські Бескиди'],
  ['trostian', 'Тростян', 1232, 'Сколівські Бескиди'],
  ['ihrovets', 'Ігровець', 1804, 'Ґорґани'],
  ['tavpishirka', 'Тавпіширка', 1768, 'Свидовець'],
  ['apetska', 'Апецька', 1577, 'Свидовець'],
]

// Область, якщо вона відрізняється від області масиву.
const oblastOverrides = {
  pikuy: 'lviv',
  trostian: 'lviv',
  magura: 'lviv',
  parashka: 'lviv',
}

const knownDescriptions = {
  hoverla: 'Найвища вершина України.',
  brebeneskul: 'Одна з найвищих вершин Чорногірського хребта.',
  'pip-ivan-chornohirskyi': 'Відома вершина з руїнами обсерваторії.',
  'pip-ivan-marmaroskyi': 'Найвища вершина Мармароського масиву.',
  syvulia: 'Найвища вершина Горган.',
  pikuy: 'Найвища вершина Вододільного хребта.',
}

// Положення вершин на схемі умовне: вершини масиву стоять уздовж його
// хребта (довга вісь зони), через одну зі зсувом убік, щоб не накладатися.
// Це не географічні координати.
function ridgePosition(massif, index, count) {
  const along = count === 1 ? 0 : -0.85 + (1.7 * index) / (count - 1)
  const side = index % 2 === 0 ? -0.5 : 0.5
  const dx = along * massif.rx
  const dy = side * massif.ry
  const angle = (massif.angle * Math.PI) / 180
  return {
    x: Math.round(massif.x + dx * Math.cos(angle) - dy * Math.sin(angle)),
    y: Math.round(massif.y + dx * Math.sin(angle) + dy * Math.cos(angle)),
  }
}

function placeAll(list) {
  const totals = {}
  for (const row of list) totals[row[3]] = (totals[row[3]] ?? 0) + 1

  const counters = {}
  return list.map(([id, name, heightM, massifName]) => {
    const massif = findMassif(massifName)
    const index = counters[massifName] ?? 0
    counters[massifName] = index + 1

    const point = ridgePosition(massif, index, totals[massifName])
    const oblast = oblasts.find((item) => item.id === (oblastOverrides[id] ?? massif.oblast))
    return {
      id,
      name,
      heightM,
      massif: massifName,
      massifNumber: massif.n,
      oblastId: oblast.id,
      oblast: oblast.name,
      lon: peakCoords[id]?.[0],
      lat: peakCoords[id]?.[1],
      hasRoutes: massifName === 'Чорногора',
      description:
        knownDescriptions[id] ?? `Вершина масиву «${massifName}», висота ${heightM} м.`,
      x: point.x,
      y: point.y,
    }
  })
}

export const peaks = placeAll(rows)

// Вершини, згруповані за областями: [{ oblast, peaks }].
export const peaksByOblast = oblasts.map((oblast) => ({
  oblast,
  peaks: peaks.filter((peak) => peak.oblastId === oblast.id).sort((a, b) => b.heightM - a.heightM),
}))
