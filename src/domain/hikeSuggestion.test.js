import { describe, expect, test } from 'vitest'
import { peaks } from '../data/peaks.js'
import { suggestHike } from './hikeSuggestion.js'

describe('suggestHike', () => {
  test('містить початкову вершину й не більше заданої кількості зупинок', () => {
    const hike = suggestHike(peaks, 'hoverla', 3)
    expect(hike.stops).toHaveLength(3)
    expect(hike.stops.map((peak) => peak.id)).toContain('hoverla')
  })

  test('усі зупинки з одного масиву й від вищої до нижчої', () => {
    const hike = suggestHike(peaks, 'syvulia')
    const heights = hike.stops.map((peak) => peak.heightM)
    expect(new Set(hike.stops.map((peak) => peak.massif)).size).toBe(1)
    expect(heights).toEqual([...heights].sort((a, b) => b - a))
  })

  test('невідома вершина дає null', () => {
    expect(suggestHike(peaks, 'missing')).toBeNull()
  })

  test('масив з однією вершиною не дає походу', () => {
    expect(suggestHike(peaks, 'pip-ivan-marmaroskyi')).toBeNull()
  })
})
