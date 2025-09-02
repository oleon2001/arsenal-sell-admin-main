import React, { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react'
import { createMap, createMarker, loadGoogleMaps } from '@/lib/googleMapsLoader'
import type { TrackingLocation } from '@/types'
import { APP_CONSTANTS } from '@/config/constants'

interface RouteReplayProps {
  locations: TrackingLocation[]
  height?: string
  autoPlay?: boolean
  playbackSpeed?: number
}

const RouteReplay: React.FC<RouteReplayProps> = ({
  locations,
  height = '400px',
  autoPlay = false,
  playbackSpeed = 1,
}) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markerRef = useRef<google.maps.Marker | null>(null)
  const trailRef = useRef<google.maps.Polyline | null>(null)
  
  const [isPlaying, setIsPlaying] = useState(autoPlay)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize map
  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current || locations.length === 0) return

      try {
        const firstLocation = locations[0]
        const [lng, lat] = firstLocation.point.coordinates

        const map = await createMap(mapRef.current, {
          center: { lat, lng },
          zoom: 15,
          mapTypeId: google.maps.MapTypeId.ROADMAP,
        })

        mapInstanceRef.current = map

        // Create marker for current position
        const marker = await createMarker({
          position: { lat, lng },
          map,
          title: 'Posición actual',
          icon: {
            url: 'data:image/svg+xml;base64,' + btoa(`
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="8" fill="#3b82f6"/>
                <circle cx="12" cy="12" r="3" fill="white"/>
              </svg>
            `),
            scaledSize: new google.maps.Size(24, 24),
            anchor: new google.maps.Point(12, 12),
          },
        })

        markerRef.current = marker

        // Create trail
        const trail = new google.maps.Polyline({
          path: [],
          geodesic: true,
          strokeColor: '#3b82f6',
          strokeOpacity: 0.8,
          strokeWeight: 3,
          map,
        })

        trailRef.current = trail

        // Fit bounds to show all locations
        const bounds = new google.maps.LatLngBounds()
        locations.forEach(location => {
          bounds.extend({
            lat: location.point.coordinates[1],
            lng: location.point.coordinates[0],
          })
        })
        map.fitBounds(bounds)

      } catch (error) {
        console.error('Map initialization error:', error)
      }
    }

    initMap()
  }, [locations])

  // Handle playback
  useEffect(() => {
    if (isPlaying && locations.length > 0) {
      const interval = setInterval(() => {
        setCurrentIndex(prev => {
          const next = prev + 1
          if (next >= locations.length) {
            setIsPlaying(false)
            return locations.length - 1
          }
          return next
        })
      }, 1000 / playbackSpeed)

      intervalRef.current = interval
      return () => clearInterval(interval)
    }
  }, [isPlaying, playbackSpeed, locations.length])

  // Update map when current index changes
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current || !trailRef.current) return
    if (currentIndex >= locations.length) return

    const currentLocation = locations[currentIndex]
    const [lng, lat] = currentLocation.point.coordinates

    // Update marker position
    markerRef.current.setPosition({ lat, lng })

    // Update trail
    const trailPath = locations.slice(0, currentIndex + 1).map(location => ({
      lat: location.point.coordinates[1],
      lng: location.point.coordinates[0],
    }))
    trailRef.current.setPath(trailPath)

    // Update progress
    setProgress((currentIndex / (locations.length - 1)) * 100)

    // Center map on current position
    mapInstanceRef.current.setCenter({ lat, lng })
  }, [currentIndex, locations])

  const handlePlay = () => setIsPlaying(!isPlaying)
  const handleReset = () => {
    setCurrentIndex(0)
    setIsPlaying(false)
  }
  const handlePrevious = () => {
    setCurrentIndex(prev => Math.max(0, prev - 10))
  }
  const handleNext = () => {
    setCurrentIndex(prev => Math.min(locations.length - 1, prev + 10))
  }

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value)
    const newIndex = Math.round((newProgress / 100) * (locations.length - 1))
    setCurrentIndex(newIndex)
    setProgress(newProgress)
  }

  if (locations.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
        <p className="text-gray-600">No hay datos de ubicación para reproducir</p>
      </div>
    )
  }

  const currentLocation = locations[currentIndex]
  const startTime = new Date(locations[0].at)
  const currentTime = new Date(currentLocation.at)

  return (
    <div className="space-y-4">
      {/* Map */}
      <div
        ref={mapRef}
        style={{ height }}
        className="w-full rounded-lg overflow-hidden shadow-md"
      />

      {/* Controls */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        {/* Playback controls */}
        <div className="flex items-center justify-center space-x-4">
          <button
            onClick={handleReset}
            className="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          
          <button
            onClick={handlePrevious}
            className="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          
          <button
            onClick={handlePlay}
            className="p-3 bg-primary-600 text-white rounded-full hover:bg-primary-700"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
          </button>
          
          <button
            onClick={handleNext}
            className="p-2 text-gray-600 hover:text-gray-800 rounded-lg hover:bg-gray-100"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleProgressChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          
          <div className="flex justify-between text-sm text-gray-600">
            <span>{startTime.toLocaleTimeString()}</span>
            <span>
              {currentIndex + 1} / {locations.length} puntos
            </span>
            <span>{currentTime.toLocaleTimeString()}</span>
          </div>
        </div>

        {/* Location info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Hora:</span>
            <div className="font-medium">{currentTime.toLocaleTimeString()}</div>
          </div>
          <div>
            <span className="text-gray-600">Velocidad:</span>
            <div className="font-medium">
              {currentLocation.speed_m_s 
                ? `${Math.round(currentLocation.speed_m_s * 3.6)} km/h`
                : '0 km/h'
              }
            </div>
          </div>
          <div>
            <span className="text-gray-600">Precisión:</span>
            <div className="font-medium">
              {currentLocation.accuracy_m 
                ? `${Math.round(currentLocation.accuracy_m)}m`
                : 'N/A'
              }
            </div>
          </div>
          <div>
            <span className="text-gray-600">Usuario:</span>
            <div className="font-medium">
              {currentLocation.user?.full_name || 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RouteReplay