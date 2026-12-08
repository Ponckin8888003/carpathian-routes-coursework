import { useEffect, useState } from 'react'
import { findPeakPlace, hasMapyKey, peakQueries } from '../services/mapyService.js'
import { errorMessage } from '../services/ServiceError.js'

// Знаходить розташування вершини в Mapy.com за назвою (кілька запитів).
// Стан: loading | ready | notfound | error.
// Компонент, який викликає хук, має отримувати key = назва, тоді при зміні
// запиту стан починається заново без синхронного setState в ефекті.
const skipped = { status: 'skipped' }

export default function useGeocodedPlace(peakName, enabled = true) {
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    if (!hasMapyKey || !enabled) return undefined
    const controller = new AbortController()
    findPeakPlace(peakQueries(peakName), controller.signal)
      .then((place) =>
        setState(place ? { status: 'ready', place } : { status: 'notfound' }),
      )
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setState({ status: 'error', message: errorMessage(error) })
      })
    return () => controller.abort()
  }, [peakName, enabled])

  return enabled ? state : skipped
}
