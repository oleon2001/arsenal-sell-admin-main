import { useState, useEffect, useCallback } from 'react'
import { AdminService } from '@/services/adminService'
import type { TrackingLocation } from '@/types'

export const useRealtimeLocations = (userIds?: string[]) => {
  const [locations, setLocations] = useState<TrackingLocation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchLocations = useCallback(async () => {
    try {
      setIsLoading(true)
      const data = await AdminService.getRealtimeLocations(userIds)
      setLocations(data)
      setError(null)
    } catch (err: any) {
      setError(err.message || 'Error loading locations')
    } finally {
      setIsLoading(false)
    }
  }, [userIds])

  useEffect(() => {
    fetchLocations()

    // Set up real-time subscription
    const unsubscribe = AdminService.subscribeToUserLocations(
      (newLocations) => {
        setLocations(newLocations)
      },
      userIds
    )

    // Refresh every 30 seconds
    const interval = setInterval(fetchLocations, 30000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [fetchLocations])

  return {
    locations,
    isLoading,
    error,
    refresh: fetchLocations,
  }
}
