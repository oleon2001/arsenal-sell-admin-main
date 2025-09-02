import { useState, useEffect } from 'react'

interface GeolocationState {
  location: { lat: number; lng: number } | null
  error: string | null
  isLoading: boolean
}

export const useGeolocation = () => {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    error: null,
    isLoading: true,
  })

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({
        location: null,
        error: 'Geolocation is not supported',
        isLoading: false,
      })
      return
    }

    const successHandler = (position: GeolocationPosition) => {
      setState({
        location: {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        },
        error: null,
        isLoading: false,
      })
    }

    const errorHandler = (error: GeolocationPositionError) => {
      setState({
        location: null,
        error: error.message,
        isLoading: false,
      })
    }

    navigator.geolocation.getCurrentPosition(successHandler, errorHandler, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    })
  }, [])

  return state
}