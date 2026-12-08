import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

// Ключ задається до імпорту модуля, бо читається під час завантаження.
beforeEach(() => {
  vi.resetModules()
  vi.stubEnv('VITE_MAPY_API_KEY', 'test-key')
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function jsonResponse(body, ok = true, status = 200) {
  return { ok, status, json: async () => body }
}

describe('mapyService', () => {
  test('геокодування повертає перший результат', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ items: [{ name: 'Говерла', position: { lon: 24.5, lat: 48.16 } }] }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const { geocodePlace } = await import('./mapyService.js')

    const place = await geocodePlace('Говерла')

    expect(place).toEqual({ name: 'Говерла', lat: 48.16, lon: 24.5 })
    expect(fetchMock.mock.calls[0][0]).toContain('apikey=test-key')
  })

  test('порожній результат геокодування дає null', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ items: [] })))
    const { geocodePlace } = await import('./mapyService.js')
    expect(await geocodePlace('нічого')).toBeNull()
  })

  test('маршрут міняє порядок координат на [широта, довгота]', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        length: 8200,
        duration: 9000,
        geometry: { geometry: { coordinates: [[24.1, 48.1], [24.2, 48.2]] } },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const { planHikingRoute } = await import('./mapyService.js')

    const route = await planHikingRoute({ lat: 48.1, lon: 24.1 }, { lat: 48.2, lon: 24.2 })

    expect(route.points).toEqual([[48.1, 24.1], [48.2, 24.2]])
    expect(route.lengthM).toBe(8200)
    const url = fetchMock.mock.calls[0][0]
    expect(url).toContain('routeType=foot_hiking')
    expect(url).toContain('start=24.1%2C48.1')
  })

  test('статус помилки перетворюється на ServiceError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({}, false, 401)))
    const { geocodePlace } = await import('./mapyService.js')
    await expect(geocodePlace('x')).rejects.toMatchObject({ code: 'HTTP', status: 401 })
  })

  test('мережева помилка перетворюється на ServiceError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    const { geocodePlace } = await import('./mapyService.js')
    await expect(geocodePlace('x')).rejects.toMatchObject({ code: 'NETWORK' })
  })

  test('форматує відстань і час', async () => {
    const { formatDistance, formatDuration } = await import('./mapyService.js')
    expect(formatDistance(8200)).toBe('8,2 км')
    expect(formatDuration(9000)).toBe('2 год 30 хв')
  })

  test('транслітерація назви вершини', async () => {
    const { transliterate } = await import('./mapyService.js')
    expect(transliterate('Говерла')).toBe('Hoverla')
    expect(transliterate('Піп Іван')).toBe('Pip Ivan')
  })

  test('пошук вершини бере перший результат у межах Карпат', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        items: [
          { name: 'Hoverla, інший регіон', position: { lon: 10, lat: 50 } },
          { name: 'Говерла', position: { lon: 24.5, lat: 48.16 } },
        ],
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const { findPeakPlace } = await import('./mapyService.js')

    const place = await findPeakPlace(['Говерла'])

    expect(place).toEqual({ name: 'Говерла', lat: 48.16, lon: 24.5 })
  })

  test('пошук вершини пробує наступний запит, якщо перший порожній', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ items: [] }))
      .mockResolvedValueOnce(
        jsonResponse({ items: [{ name: 'Petros', position: { lon: 24.4, lat: 48.1 } }] }),
      )
    vi.stubGlobal('fetch', fetchMock)
    const { findPeakPlace } = await import('./mapyService.js')

    const place = await findPeakPlace(['Петрос', 'Petros'])

    expect(place?.name).toBe('Petros')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  test('посилання на сайт Mapy.com містить координати', async () => {
    const { mapyPageUrl } = await import('./mapyService.js')
    expect(mapyPageUrl({ lat: 48.16, lon: 24.5 })).toContain('x=24.5&y=48.16')
  })
})
