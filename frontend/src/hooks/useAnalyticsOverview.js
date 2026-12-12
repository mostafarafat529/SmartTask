import { useCallback, useEffect, useState } from 'react'
import * as analyticsService from '../services/analytics.service'
import { getErrorMessage } from '../utils/getErrorMessage'

export function useAnalyticsOverview() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOverview = useCallback(async (signal) => {
    try {
      const data = await analyticsService.getOverview({ signal })

      if (signal?.aborted) return

      setOverview(data)
      setError('')
    } catch (requestError) {
      if (requestError?.code === 'ERR_CANCELED' || signal?.aborted) return

      setOverview(null)
      setError(
        requestError?.response?.status === 404
          ? 'Analytics overview is not available yet.'
          : getErrorMessage(requestError, 'Unable to load analytics data.'),
      )
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    // The overview request updates state only after the async response settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOverview(controller.signal)

    return () => controller.abort()
  }, [loadOverview])

  const reload = useCallback(() => {
    setLoading(true)
    setError('')
    return loadOverview()
  }, [loadOverview])

  return { overview, loading, error, reload }
}
