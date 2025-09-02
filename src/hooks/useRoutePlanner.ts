import { useState, useCallback } from 'react'
import { PlanningService } from '@/services/planningService'
import type { Customer, RoutePlan } from '@/types'

export const useRoutePlanner = () => {
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [optimizedRoute, setOptimizedRoute] = useState<Customer[]>([])

  const optimizeRoute = useCallback(async (
    customers: Customer[],
    startLocation?: { lat: number; lng: number }
  ) => {
    try {
      setIsOptimizing(true)
      const optimized = await PlanningService.optimizeRoute(customers, startLocation)
      setOptimizedRoute(optimized)
      return optimized
    } catch (error) {
      console.error('Route optimization error:', error)
      throw error
    } finally {
      setIsOptimizing(false)
    }
  }, [])

  const createRoute = useCallback(async (
    name: string,
    date: string,
    ownerId: string,
    customers: Customer[]
  ): Promise<RoutePlan> => {
    try {
      return await PlanningService.createOptimizedRoute(name, date, ownerId, customers)
    } catch (error) {
      console.error('Create route error:', error)
      throw error
    }
  }, [])

  const reassignCustomer = useCallback(async (
    customerId: string,
    newOwnerId: string,
    oldOwnerId?: string
  ) => {
    try {
      await PlanningService.reassignCustomer(customerId, newOwnerId, oldOwnerId)
    } catch (error) {
      console.error('Reassign customer error:', error)
      throw error
    }
  }, [])

  return {
    isOptimizing,
    optimizedRoute,
    optimizeRoute,
    createRoute,
    reassignCustomer,
  }
}