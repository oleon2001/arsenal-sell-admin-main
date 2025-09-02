import { Loader } from '@googlemaps/js-api-loader'
import EnvConfig from '@/config/env'

let googleMapsPromise: Promise<typeof google> | null = null

export const loadGoogleMaps = (): Promise<typeof google> => {
  if (googleMapsPromise) {
    return googleMapsPromise
  }

  const loader = new Loader({
    apiKey: EnvConfig.googleMapsApiKey,
    version: 'weekly',
    libraries: ['places', 'geometry', 'drawing'],
    region: 'MX',
    language: 'es',
  })

  googleMapsPromise = loader.load()
  return googleMapsPromise
}

export const createMap = async (
  element: HTMLElement,
  options: google.maps.MapOptions
): Promise<google.maps.Map> => {
  const google = await loadGoogleMaps()
  return new google.maps.Map(element, options)
}

export const createMarker = async (
  options: google.maps.MarkerOptions
): Promise<google.maps.Marker> => {
  const google = await loadGoogleMaps()
  return new google.maps.Marker(options)
}

export const calculateDistance = async (
  from: google.maps.LatLng,
  to: google.maps.LatLng
): Promise<number> => {
  const google = await loadGoogleMaps()
  return google.maps.geometry.spherical.computeDistanceBetween(from, to)
}
