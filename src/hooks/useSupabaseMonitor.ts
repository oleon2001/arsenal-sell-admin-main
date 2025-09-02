import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

interface QueryLog {
  id: string
  timestamp: Date
  table: string
  operation: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'RPC'
  success: boolean
  duration: number
  error?: string
  data?: any
}

interface SupabaseMonitor {
  queryLogs: QueryLog[]
  isMonitoring: boolean
  startMonitoring: () => void
  stopMonitoring: () => void
  clearLogs: () => void
  getStats: () => {
    totalQueries: number
    successfulQueries: number
    failedQueries: number
    averageDuration: number
    mostUsedTable: string
  }
}

export const useSupabaseMonitor = (): SupabaseMonitor => {
  const [queryLogs, setQueryLogs] = useState<QueryLog[]>([])
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [originalMethods, setOriginalMethods] = useState<any>({})

  const logQuery = useCallback((log: Omit<QueryLog, 'id' | 'timestamp'>) => {
    const newLog: QueryLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date()
    }
    
    setQueryLogs(prev => [newLog, ...prev.slice(0, 99)]) // Mantener solo los últimos 100 logs
  }, [])

  const startMonitoring = useCallback(() => {
    if (isMonitoring) return

    // Guardar métodos originales
    const original = {
      from: supabase.from,
      rpc: supabase.rpc,
      channel: supabase.channel
    }
    setOriginalMethods(original)

    // Interceptar método from()
    supabase.from = function(table: string) {
      const startTime = Date.now()
      const originalFrom = original.from.bind(this)
      const query = originalFrom(table)

      // Interceptar select()
      const originalSelect = query.select
      query.select = function(...args: any[]) {
        const selectStart = Date.now()
        const result = originalSelect.apply(this, args)
        
        // Interceptar la promesa
        if (result && typeof result.then === 'function') {
          return result.then((response: any) => {
            const duration = Date.now() - selectStart
            logQuery({
              table,
              operation: 'SELECT',
              success: !response.error,
              duration,
              error: response.error?.message,
              data: response.data?.length || 0
            })
            return response
          }).catch((error: any) => {
            const duration = Date.now() - selectStart
            logQuery({
              table,
              operation: 'SELECT',
              success: false,
              duration,
              error: error.message
            })
            throw error
          })
        }
        return result
      }

      // Interceptar insert()
      const originalInsert = query.insert
      query.insert = function(...args: any[]) {
        const insertStart = Date.now()
        const result = originalInsert.apply(this, args)
        
        if (result && typeof result.then === 'function') {
          return result.then((response: any) => {
            const duration = Date.now() - insertStart
            logQuery({
              table,
              operation: 'INSERT',
              success: !response.error,
              duration,
              error: response.error?.message,
              data: response.data?.length || 0
            })
            return response
          }).catch((error: any) => {
            const duration = Date.now() - insertStart
            logQuery({
              table,
              operation: 'INSERT',
              success: false,
              duration,
              error: error.message
            })
            throw error
          })
        }
        return result
      }

      // Interceptar update()
      const originalUpdate = query.update
      query.update = function(...args: any[]) {
        const updateStart = Date.now()
        const result = originalUpdate.apply(this, args)
        
        if (result && typeof result.then === 'function') {
          return result.then((response: any) => {
            const duration = Date.now() - updateStart
            logQuery({
              table,
              operation: 'UPDATE',
              success: !response.error,
              duration,
              error: response.error?.message,
              data: response.data?.length || 0
            })
            return response
          }).catch((error: any) => {
            const duration = Date.now() - updateStart
            logQuery({
              table,
              operation: 'UPDATE',
              success: false,
              duration,
              error: error.message
            })
            throw error
          })
        }
        return result
      }

      // Interceptar delete()
      const originalDelete = query.delete
      query.delete = function(...args: any[]) {
        const deleteStart = Date.now()
        const result = originalDelete.apply(this, args)
        
        if (result && typeof result.then === 'function') {
          return result.then((response: any) => {
            const duration = Date.now() - deleteStart
            logQuery({
              table,
              operation: 'DELETE',
              success: !response.error,
              duration,
              error: response.error?.message,
              data: response.data?.length || 0
            })
            return response
          }).catch((error: any) => {
            const duration = Date.now() - deleteStart
            logQuery({
              table,
              operation: 'DELETE',
              success: false,
              duration,
              error: error.message
            })
            throw error
          })
        }
        return result
      }

      return query
    }

    // Interceptar método rpc()
    supabase.rpc = function(functionName: string, params?: any) {
      const startTime = Date.now()
      const originalRpc = original.rpc.bind(this)
      const result = originalRpc(functionName, params)
      
      if (result && typeof result.then === 'function') {
        return result.then((response: any) => {
          const duration = Date.now() - startTime
          logQuery({
            table: functionName,
            operation: 'RPC',
            success: !response.error,
            duration,
            error: response.error?.message,
            data: response.data?.length || 0
          })
          return response
        }).catch((error: any) => {
          const duration = Date.now() - startTime
          logQuery({
            table: functionName,
            operation: 'RPC',
            success: false,
            duration,
            error: error.message
          })
          throw error
        })
      }
      return result
    }

    setIsMonitoring(true)
    console.log('🔍 Monitoreo de Supabase iniciado')
  }, [isMonitoring, logQuery])

  const stopMonitoring = useCallback(() => {
    if (!isMonitoring) return

    // Restaurar métodos originales
    if (originalMethods.from) {
      supabase.from = originalMethods.from
    }
    if (originalMethods.rpc) {
      supabase.rpc = originalMethods.rpc
    }

    setIsMonitoring(false)
    console.log('🔍 Monitoreo de Supabase detenido')
  }, [isMonitoring, originalMethods])

  const clearLogs = useCallback(() => {
    setQueryLogs([])
  }, [])

  const getStats = useCallback(() => {
    if (queryLogs.length === 0) {
      return {
        totalQueries: 0,
        successfulQueries: 0,
        failedQueries: 0,
        averageDuration: 0,
        mostUsedTable: 'N/A'
      }
    }

    const successfulQueries = queryLogs.filter(log => log.success).length
    const failedQueries = queryLogs.length - successfulQueries
    const averageDuration = queryLogs.reduce((sum, log) => sum + log.duration, 0) / queryLogs.length

    // Encontrar tabla más usada
    const tableCounts: Record<string, number> = {}
    queryLogs.forEach(log => {
      tableCounts[log.table] = (tableCounts[log.table] || 0) + 1
    })
    const mostUsedTable = Object.entries(tableCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A'

    return {
      totalQueries: queryLogs.length,
      successfulQueries,
      failedQueries,
      averageDuration: Math.round(averageDuration),
      mostUsedTable
    }
  }, [queryLogs])

  useEffect(() => {
    return () => {
      if (isMonitoring) {
        stopMonitoring()
      }
    }
  }, [isMonitoring, stopMonitoring])

  return {
    queryLogs,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    clearLogs,
    getStats
  }
}
