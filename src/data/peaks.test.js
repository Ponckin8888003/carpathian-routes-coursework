import { expect, test } from 'vitest'
import { peaks } from './peaks.js'

test('ідентифікатори вершин унікальні', () => {
  expect(new Set(peaks.map((peak) => peak.id)).size).toBe(peaks.length)
})

test('кожна вершина має висоту й позицію на схемі', () => {
  for (const peak of peaks) {
    expect(peak.heightM).toBeGreaterThan(1000)
    expect(peak.x).toBeGreaterThan(0)
    expect(peak.y).toBeGreaterThan(0)
  }
})
