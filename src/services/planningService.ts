import { supabase } from '@/lib/supabase'
import { loadGoogleMaps } from '@/lib/googleMapsLoader'
import type { Customer, RoutePlan, RouteStop } from '@/types'

export class PlanningService {
  static async optimizeRoute(
    customers: Customer[],
    startLocation?: { lat: number; lng: number }
  ): Promise<Customer[]> {
    try {
      const google = await loadGoogleMaps()
      
      if (!startLocation) {
        startLocation = { lat: 19.4326, lng: -99.1332 } // Default Mexico City
      }

      // Filter customers with valid coordinates
      const validCustomers = customers.filter(
        customer => customer.location?.coordinates
      )

      if (validCustomers.length === 0) {
        return customers
      }

      // Use Google Maps Distance Matrix to optimize route
      const service = new google.maps.DistanceMatrixService()
      
      const origins = [
        new google.maps.LatLng(startLocation.lat, startLocation.lng),
        ...validCustomers.map(customer => 
          new google.maps.LatLng(
            customer.location!.coordinates[1],
            customer.location!.coordinates[0]
          )
        )
      ]

      const destinations = validCustomers.map(customer => 
        new google.maps.LatLng(
          customer.location!.coordinates[1],
          customer.location!.coordinates[0]
        )
      )

      return new Promise((resolve, reject) => {
        service.getDistanceMatrix({
          origins,
          destinations,
          travelMode: google.maps.TravelMode.DRIVING,
          unitSystem: google.maps.UnitSystem.METRIC,
          avoidHighways: false,
          avoidTolls: false,
        }, (response, status) => {
          if (status === google.maps.DistanceMatrixStatus.OK && response) {
            // Simple nearest neighbor optimization
            const optimizedCustomers = this.nearestNeighborOptimization(
              validCustomers,
              response,
              startLocation!
            )
            resolve(optimizedCustomers)
          } else {
            reject(new Error('Distance Matrix request failed'))
          }
        })
      })
    } catch (error) {
      console.error('Route optimization error:', error)
      return customers
    }
  }

  private static nearestNeighborOptimization(
    customers: Customer[],
    distanceMatrix: google.maps.DistanceMatrixResponse,
    startLocation: { lat: number; lng: number }
  ): Customer[] {
    const optimizedRoute: Customer[] = []
    const remaining = [...customers]
    let currentIndex = -1 // Start from origin

    while (remaining.length > 0) {
      let nearestIndex = 0
      let shortestDistance = Infinity

      // Find nearest unvisited customer
      remaining.forEach((customer, index) => {
        const distanceIndex = currentIndex === -1 ? 0 : currentIndex + 1
        const distance = distanceMatrix.rows[distanceIndex]?.elements[index]?.distance?.value

        if (distance && distance < shortestDistance) {
          shortestDistance = distance
          nearestIndex = index
        }
      })

      // Add nearest customer to route
      const nearestCustomer = remaining.splice(nearestIndex, 1)[0]
      optimizedRoute.push(nearestCustomer)
      currentIndex = customers.indexOf(nearestCustomer)
    }

    return optimizedRoute
  }

  static async createOptimizedRoute(
    name: string,
    date: string,
    ownerId: string,
    customers: Customer[]
  ): Promise<RoutePlan> {
    // Optimize customer order
    const optimizedCustomers = await this.optimizeRoute(customers)

    // Create route
    const { data: route, error: routeError } = await supabase
      .from('routes')
      .insert({
        name,
        date,
        owner_id: ownerId,
      })
      .select()
      .single()

    if (routeError) throw routeError

    // Create route stops
    const stops = optimizedCustomers.map((customer, index) => ({
      route_id: route.id,
      customer_id: customer.id,
      sequence: index + 1,
      planned_time: new Date(
        new Date(`${date}T08:00:00`).getTime() + 
        (index * 30 * 60 * 1000) // 30 minutes per stop
      ).toISOString(),
    }))

    const { error: stopsError } = await supabase
      .from('route_stops')
      .insert(stops)

    if (stopsError) throw stopsError

    // Return route with stops
    const { data: fullRoute, error: fetchError } = await supabase
      .from('routes')
      .select(`
        *,
        owner:profiles(*),
        stops:route_stops(*, customer:customers(*))
      `)
      .eq('id', route.id)
      .single()

    if (fetchError) throw fetchError
    return fullRoute
  }

  static async reassignCustomer(
    customerId: string,
    newOwnerId: string,
    oldOwnerId?: string
  ): Promise<void> {
    const { error } = await supabase
      .from('customers')
      .update({ created_by: newOwnerId })
      .eq('id', customerId)

    if (error) throw error

    // Log the reassignment
    await supabase
      .from('audit_logs')
      .insert({
        action: 'CUSTOMER_REASSIGNED',
        entity: 'customers',
        entity_id: customerId,
        details: {
          old_owner_id: oldOwnerId,
          new_owner_id: newOwnerId,
        },
      })
  }
}