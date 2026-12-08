// Пропозиція походу масивом: найвищі вершини масиву від вищої до нижчої.
// Функція чиста й не вигадує довжин чи часу: ці значення дає лише
// побудова маршруту через Mapy.com.
export function suggestHike(peaks, peakId, maxStops = 4) {
  const start = peaks.find((peak) => peak.id === peakId)
  if (!start) return null

  const sameMassif = peaks
    .filter((peak) => peak.massif === start.massif)
    .sort((a, b) => b.heightM - a.heightM)

  if (sameMassif.length < 2) return null

  const others = sameMassif.filter((peak) => peak.id !== start.id)
  // Вершини, найближчі за висотою до початкової, ідуть першими.
  others.sort(
    (a, b) =>
      Math.abs(a.heightM - start.heightM) - Math.abs(b.heightM - start.heightM),
  )
  const stops = [start, ...others.slice(0, maxStops - 1)].sort(
    (a, b) => b.heightM - a.heightM,
  )

  return { massif: start.massif, stops }
}
