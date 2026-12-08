import { project } from './geo.js'

// Гірські масиви. lon, lat — центр масиву; rx, ry — півосі зони в пікселях
// схеми; angle — нахил зони вздовж хребта (градуси). Групи відповідають
// фізико-географічному поділу Карпат.
const list = [
  { id: 'skole', oblast: 'lviv', n: 1, name: 'Сколівські Бескиди', group: 'Зовнішні (Скибові)', lon: 23.55, lat: 49.15, rx: 62, ry: 22, angle: 30 },
  { id: 'gorgany', oblast: 'if', n: 2, name: 'Ґорґани', group: 'Зовнішні (Скибові)', lon: 24.1, lat: 48.5, rx: 82, ry: 34, angle: 38 },
  { id: 'watershed', oblast: 'zak', n: 3, name: 'Вододільний хребет', group: 'Водороздільно-Верховинські', lon: 23.4, lat: 48.88, rx: 60, ry: 15, angle: 30 },
  { id: 'runa', oblast: 'zak', n: 4, name: 'Полонина Руна', group: 'Полонинсько-Чорногірські', lon: 22.9, lat: 48.65, rx: 42, ry: 20, angle: -30 },
  { id: 'borzhava', oblast: 'zak', n: 5, name: 'Боржава', group: 'Полонинсько-Чорногірські', lon: 23.2, lat: 48.5, rx: 50, ry: 19, angle: 0 },
  { id: 'svydovets', oblast: 'zak', n: 6, name: 'Свидовець', group: 'Полонинсько-Чорногірські', lon: 24.05, lat: 48.33, rx: 55, ry: 20, angle: 15 },
  { id: 'chornohora', oblast: 'if', n: 7, name: 'Чорногора', group: 'Полонинсько-Чорногірські', lon: 24.52, lat: 48.14, rx: 95, ry: 26, angle: 55 },
  { id: 'marmarosy', oblast: 'zak', n: 8, name: 'Мармароси', group: 'Мармароси', lon: 24.38, lat: 47.99, rx: 52, ry: 17, angle: 8 },
]

// Зони розтягнуто в 1,3 раза, щоб на них вміщалися позначки вершин.
const ZOOM = 1.3

export const massifs = list.map((massif) => ({
  ...massif,
  rx: Math.round(massif.rx * ZOOM),
  ry: Math.round(massif.ry * ZOOM),
  ...project(massif.lon, massif.lat),
}))

export function findMassif(name) {
  return massifs.find((massif) => massif.name === name)
}

export const massifGroups = [...new Set(massifs.map((massif) => massif.group))]
