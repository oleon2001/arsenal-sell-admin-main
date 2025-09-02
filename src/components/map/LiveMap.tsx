import React, { useEffect, useRef, useState } from 'react'
import { createMap, createMarker, loadGoogleMaps } from '@/lib/googleMapsLoader'
import { useRealtimeLocations } from '@/hooks/useRealtimeLocations'
import type { Customer, TrackingLocation } from '@/types'
import { Target, Maximize } from 'lucide-react'
import { APP_CONSTANTS } from '@/config/constants'

interface LiveMapProps {
  customers?: Customer[]
  userIds?: string[]
  height?: string
  onMarkerClick?: (customer: Customer) => void
  showTrails?: boolean
  center?: { lat: number; lng: number }
  zoom?: number
}

const LiveMap: React.FC<LiveMapProps> = ({
  customers = [],
  userIds,
  height = '400px',
  onMarkerClick,
  showTrails = true,
  center = APP_CONSTANTS.DEFAULT_MAP_CENTER,
  zoom = APP_CONSTANTS.DEFAULT_MAP_ZOOM,
}) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const trailsRef = useRef<google.maps.Polyline[]>([])
  
  const { locations, isLoading, error } = useRealtimeLocations(userIds)
  const [isMapLoaded, setIsMapLoaded] = useState(false)

  // Initialize map
  useEffect(() => {
    const initMap = async () => {
      if (!mapRef.current) return

      try {
        const map = await createMap(mapRef.current, {
          center,
          zoom,
          mapTypeId: google.maps.MapTypeId.ROADMAP,
          streetViewControl: false,
          fullscreenControl: true,
          zoomControl: true,
          mapTypeControl: false,
        })

        mapInstanceRef.current = map
        setIsMapLoaded(true)
      } catch (error) {
        console.error('Map initialization error:', error)
      }
    }

    initMap()
  }, [center, zoom])

  // Update customer markers
  useEffect(() => {
    if (!mapInstanceRef.current || !isMapLoaded) return

    const updateCustomerMarkers = async () => {
      // Clear existing customer markers
      markersRef.current.forEach(marker => marker.setMap(null))
      markersRef.current = []

      // Add customer markers
      for (const customer of customers) {
        if (customer.location?.coordinates) {
          const [lng, lat] = customer.location.coordinates
          
          const marker = await createMarker({
            position: { lat, lng },
            map: mapInstanceRef.current,
            title: customer.name,
            icon: {
              url: 'data:image/svg+xml;base64,' + btoa(`
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#2196f3"/>
                  <circle cx="12" cy="9" r="2.5" fill="white"/>
                </svg>
              `),
              scaledSize: new google.maps.Size(32, 32),
              anchor: new google.maps.Point(16, 32),
            },
          })

          marker.addListener('click', () => {
            onMarkerClick?.(customer)
          })

          markersRef.current.push(marker)
        }
      }
    }

    updateCustomerMarkers()
  }, [customers, isMapLoaded, onMarkerClick])

  // Update user location markers and trails
  useEffect(() => {
    if (!mapInstanceRef.current || !isMapLoaded) return

    const updateUserLocations = async () => {
      // Group locations by user
      const locationsByUser = locations.reduce((acc, location) => {
        const userId = location.user_id
        if (!acc[userId]) acc[userId] = []
        acc[userId].push(location)
        return acc
      }, {} as Record<string, TrackingLocation[]>)

      // Clear existing trails
      trailsRef.current.forEach(trail => trail.setMap(null))
      trailsRef.current = []

      // Create markers and trails for each user
      for (const [userId, userLocations] of Object.entries(locationsByUser)) {
        if (userLocations.length === 0) continue

        const latestLocation = userLocations[0] // Most recent
        const [lng, lat] = latestLocation.point.coordinates

        // User marker
        const userMarker = await createMarker({
          position: { lat, lng },
          map: mapInstanceRef.current,
          title: latestLocation.user?.full_name || 'Usuario',
          icon: {
            url: 'data:image/svg+xml;base64,' + btoa(`
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="8" fill="${APP_CONSTANTS.ROLE_COLORS[latestLocation.user?.role || 'VENDEDOR']}"/>
                <circle cx="12" cy="12" r="3" fill="white"/>
              </svg>
            `),
            scaledSize: new google.maps.Size(24, 24),
            anchor: new google.maps.Point(12, 12),
          },
        })

        markersRef.current.push(userMarker)

        // Create trail if enabled and multiple locations
        if (showTrails && userLocations.length > 1) {
          const path = userLocations
            .reverse() // Oldest first
            .map(location => ({
              lat: location.point.coordinates[1],
              lng: location.point.coordinates[0],
            }))

          const trail = new google.maps.Polyline({
            path,
            geodesic: true,
            strokeColor: APP_CONSTANTS.ROLE_COLORS[latestLocation.user?.role || 'VENDEDOR'],
            strokeOpacity: 1.0,
            strokeWeight: 3,
            map: mapInstanceRef.current,
          })

          trailsRef.current.push(trail)
        }
      }
    }

    updateUserLocations()
  }, [locations, isMapLoaded, showTrails])

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-sm text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <div
        ref={mapRef}
        style={{ height }}
        className="w-full rounded-lg overflow-hidden shadow-md"
      />
      
      {(isLoading || !isMapLoaded) && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Cargando mapa...</p>
          </div>
        </div>
      )}

      {/* Map controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <button
          onClick={() => {
            if (mapInstanceRef.current && locations.length > 0) {
              // Center on first user location
              const [lng, lat] = locations[0].point.coordinates
              mapInstanceRef.current.setCenter({ lat, lng })
              mapInstanceRef.current.setZoom(15)
            }
          }}
          className="bg-white p-2 rounded-lg shadow-md hover:bg-gray-50"
          title="Centrar en equipo"
        >
          <Target className="w-4 h-4" />
        </button>
        
        <button
          onClick={() => {
            if (mapInstanceRef.current) {
              // Fit all markers in view
              const bounds = new google.maps.LatLngBounds()
              
              locations.forEach(location => {
                bounds.extend({
                  lat: location.point.coordinates[1],
                  lng: location.point.coordinates[0],
                })
              })
              
              customers.forEach(customer => {
                if (customer.location?.coordinates) {
                  bounds.extend({
                    lat: customer.location.coordinates[1],
                    lng: customer.location.coordinates[0],
                  })
                }
              })
              
              mapInstanceRef.current.fitBounds(bounds)
            }
          }}
          className="bg-white p-2 rounded-lg shadow-md hover:bg-gray-50"
          title="Ver todo"
        >
          <Maximize className="w-4 h-4" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-md">
        <div className="text-xs font-medium text-gray-700 mb-2">Leyenda</div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-xs text-gray-600">Clientes</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-vendedor rounded-full"></div>
            <span className="text-xs text-gray-600">Vendedores</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-repartidor rounded-full"></div>
            <span className="text-xs text-gray-600">Repartidores</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LiveMap