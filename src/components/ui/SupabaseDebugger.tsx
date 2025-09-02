import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { AdminService } from '@/services/adminService'
import { InventoryService } from '@/services/inventoryService'
import { useSupabaseMonitor } from '@/hooks/useSupabaseMonitor'
import { 
  Database, 
  Users, 
  MapPin, 
  Package, 
  Activity,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Play,
  Square,
  Trash2,
  BarChart3
} from 'lucide-react'

interface ConnectionStatus {
  supabase: boolean
  auth: boolean
  database: boolean
  realtime: boolean
}

interface TestData {
  users: any[]
  customers: any[]
  inventory: any[]
  kpis: any
  error?: string
}

const SupabaseDebugger: React.FC = () => {
  const { user } = useAuth()
  const {
    queryLogs,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    clearLogs,
    getStats
  } = useSupabaseMonitor()
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    supabase: false,
    auth: false,
    database: false,
    realtime: false
  })
  const [testData, setTestData] = useState<TestData>({
    users: [],
    customers: [],
    inventory: [],
    kpis: null
  })
  const [isLoading, setIsLoading] = useState(false)
  const [realtimeMessages, setRealtimeMessages] = useState<string[]>([])

  // Verificar conexión básica de Supabase
  const checkSupabaseConnection = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('count').limit(1)
      setConnectionStatus(prev => ({ ...prev, supabase: !error }))
      return !error
    } catch (error) {
      setConnectionStatus(prev => ({ ...prev, supabase: false }))
      return false
    }
  }

  // Verificar autenticación
  const checkAuth = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      setConnectionStatus(prev => ({ ...prev, auth: !!session }))
      return !!session
    } catch (error) {
      setConnectionStatus(prev => ({ ...prev, auth: false }))
      return false
    }
  }

  // Verificar acceso a base de datos
  const checkDatabaseAccess = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('id').limit(1)
      setConnectionStatus(prev => ({ ...prev, database: !error }))
      return !error
    } catch (error) {
      setConnectionStatus(prev => ({ ...prev, database: false }))
      return false
    }
  }

  // Verificar suscripciones en tiempo real
  const checkRealtimeConnection = () => {
    try {
      const channel = supabase
        .channel('test_realtime')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'profiles' },
          (payload) => {
            setRealtimeMessages(prev => [
              `Realtime: ${payload.event} en ${payload.table}`,
              ...prev.slice(0, 9) // Mantener solo los últimos 10 mensajes
            ])
          }
        )
        .subscribe((status) => {
          setConnectionStatus(prev => ({ ...prev, realtime: status === 'SUBSCRIBED' }))
        })

      return () => {
        supabase.removeChannel(channel)
      }
    } catch (error) {
      setConnectionStatus(prev => ({ ...prev, realtime: false }))
    }
  }

  // Cargar datos de prueba
  const loadTestData = async () => {
    setIsLoading(true)
    try {
      const [users, customers, inventory, kpis] = await Promise.all([
        AdminService.getUsers({ page: 0, limit: 5 }),
        AdminService.getCustomers({ page: 0, limit: 5 }),
        InventoryService.getInventory({ page: 0, limit: 5 }),
        AdminService.getKPIs('daily')
      ])

      setTestData({
        users: users.data,
        customers: customers.data,
        inventory: inventory.data,
        kpis
      })
    } catch (error: any) {
      setTestData(prev => ({ ...prev, error: error.message }))
    } finally {
      setIsLoading(false)
    }
  }

  // Ejecutar todas las verificaciones
  const runAllChecks = async () => {
    await checkSupabaseConnection()
    await checkAuth()
    await checkDatabaseAccess()
    checkRealtimeConnection()
    await loadTestData()
  }

  useEffect(() => {
    runAllChecks()
  }, [])

  const getStatusIcon = (status: boolean) => {
    return status ? (
      <CheckCircle className="w-5 h-5 text-green-500" />
    ) : (
      <XCircle className="w-5 h-5 text-red-500" />
    )
  }

  const getStatusText = (status: boolean) => {
    return status ? 'Conectado' : 'Desconectado'
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Database className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-900">Diagnóstico de Supabase</h2>
        </div>
        <button
          onClick={runAllChecks}
          disabled={isLoading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </button>
      </div>

      {/* Estado de Conexión */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 border rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(connectionStatus.supabase)}
            <span className="font-medium">Supabase</span>
          </div>
          <p className="text-sm text-gray-600">{getStatusText(connectionStatus.supabase)}</p>
        </div>

        <div className="p-4 border rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(connectionStatus.auth)}
            <span className="font-medium">Autenticación</span>
          </div>
          <p className="text-sm text-gray-600">{getStatusText(connectionStatus.auth)}</p>
        </div>

        <div className="p-4 border rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(connectionStatus.database)}
            <span className="font-medium">Base de Datos</span>
          </div>
          <p className="text-sm text-gray-600">{getStatusText(connectionStatus.database)}</p>
        </div>

        <div className="p-4 border rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            {getStatusIcon(connectionStatus.realtime)}
            <span className="font-medium">Tiempo Real</span>
          </div>
          <p className="text-sm text-gray-600">{getStatusText(connectionStatus.realtime)}</p>
        </div>
      </div>

      {/* Información del Usuario */}
      {user && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Usuario Conectado</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Nombre:</span> {user.full_name}
            </div>
            <div>
              <span className="font-medium">Email:</span> {user.email}
            </div>
            <div>
              <span className="font-medium">Rol:</span> {user.role}
            </div>
            <div>
              <span className="font-medium">Compañía:</span> {user.company_id || 'N/A'}
            </div>
          </div>
        </div>
      )}

      {/* Datos de Prueba */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Usuarios */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Users className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium">Usuarios ({testData.users.length})</h3>
          </div>
          {isLoading ? (
            <div className="text-sm text-gray-500">Cargando...</div>
          ) : (
            <div className="space-y-2">
              {testData.users.map((user: any) => (
                <div key={user.id} className="text-sm p-2 bg-gray-50 rounded">
                  <div className="font-medium">{user.full_name}</div>
                  <div className="text-gray-600">{user.email}</div>
                  <div className="text-xs text-gray-500">{user.role}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clientes */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <MapPin className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium">Clientes ({testData.customers.length})</h3>
          </div>
          {isLoading ? (
            <div className="text-sm text-gray-500">Cargando...</div>
          ) : (
            <div className="space-y-2">
              {testData.customers.map((customer: any) => (
                <div key={customer.id} className="text-sm p-2 bg-gray-50 rounded">
                  <div className="font-medium">{customer.name}</div>
                  <div className="text-gray-600">{customer.email}</div>
                  <div className="text-xs text-gray-500">{customer.code}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Inventario */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Package className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium">Inventario ({testData.inventory.length})</h3>
          </div>
          {isLoading ? (
            <div className="text-sm text-gray-500">Cargando...</div>
          ) : (
            <div className="space-y-2">
              {testData.inventory.map((item: any) => (
                <div key={item.id} className="text-sm p-2 bg-gray-50 rounded">
                  <div className="font-medium">{item.product_name}</div>
                  <div className="text-gray-600">Stock: {item.current_stock}</div>
                  <div className="text-xs text-gray-500">{item.warehouse_name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* KPIs */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-3">
            <Activity className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium">KPIs</h3>
          </div>
          {isLoading ? (
            <div className="text-sm text-gray-500">Cargando...</div>
          ) : testData.kpis ? (
            <div className="space-y-2">
              <div className="text-sm p-2 bg-gray-50 rounded">
                <div className="font-medium">Visitas Hoy</div>
                <div className="text-lg font-bold text-blue-600">{testData.kpis.visits_today || 0}</div>
              </div>
              <div className="text-sm p-2 bg-gray-50 rounded">
                <div className="font-medium">Ventas Activas</div>
                <div className="text-lg font-bold text-green-600">{testData.kpis.active_sales || 0}</div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">No disponible</div>
          )}
        </div>
      </div>

      {/* Mensajes en Tiempo Real */}
      <div className="mt-6 border rounded-lg p-4">
        <h3 className="font-medium mb-3">Mensajes en Tiempo Real</h3>
        <div className="max-h-32 overflow-y-auto space-y-1">
          {realtimeMessages.length > 0 ? (
            realtimeMessages.map((message, index) => (
              <div key={index} className="text-xs p-2 bg-green-50 text-green-700 rounded">
                {message}
              </div>
            ))
          ) : (
            <div className="text-sm text-gray-500">Esperando eventos...</div>
          )}
        </div>
      </div>

      {/* Errores */}
      {testData.error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2 mb-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <h3 className="font-medium text-red-900">Error</h3>
          </div>
          <p className="text-sm text-red-700">{testData.error}</p>
        </div>
      )}

      {/* Información de Configuración */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium mb-2">Configuración</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">URL Supabase:</span>
            <div className="text-gray-600 break-all">
              {import.meta.env.VITE_SUPABASE_URL}
            </div>
          </div>
          <div>
            <span className="font-medium">Clave Anónima:</span>
            <div className="text-gray-600 break-all">
              {import.meta.env.VITE_SUPABASE_ANON_KEY?.substring(0, 20)}...
            </div>
          </div>
        </div>
      </div>

      {/* Monitoreo de Consultas */}
      <div className="mt-6 border rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-gray-600" />
            <h3 className="font-medium">Monitoreo de Consultas</h3>
          </div>
          <div className="flex items-center space-x-2">
            {isMonitoring ? (
              <button
                onClick={stopMonitoring}
                className="flex items-center space-x-1 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                <Square className="w-4 h-4" />
                <span>Detener</span>
              </button>
            ) : (
              <button
                onClick={startMonitoring}
                className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
              >
                <Play className="w-4 h-4" />
                <span>Iniciar</span>
              </button>
            )}
            <button
              onClick={clearLogs}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
            >
              <Trash2 className="w-4 h-4" />
              <span>Limpiar</span>
            </button>
          </div>
        </div>

        {/* Estadísticas */}
        {queryLogs.length > 0 && (
          <div className="mb-4 p-3 bg-blue-50 rounded">
            <h4 className="font-medium text-blue-900 mb-2">Estadísticas</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="font-medium">Total:</span> {getStats().totalQueries}
              </div>
              <div>
                <span className="font-medium">Exitosas:</span> {getStats().successfulQueries}
              </div>
              <div>
                <span className="font-medium">Fallidas:</span> {getStats().failedQueries}
              </div>
              <div>
                <span className="font-medium">Promedio:</span> {getStats().averageDuration}ms
              </div>
              <div>
                <span className="font-medium">Tabla más usada:</span> {getStats().mostUsedTable}
              </div>
            </div>
          </div>
        )}

        {/* Logs de Consultas */}
        <div className="max-h-64 overflow-y-auto space-y-2">
          {queryLogs.length > 0 ? (
            queryLogs.map((log) => (
              <div
                key={log.id}
                className={`text-xs p-2 rounded border-l-4 ${
                  log.success
                    ? 'bg-green-50 border-green-400 text-green-800'
                    : 'bg-red-50 border-red-400 text-red-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">{log.operation}</span>
                    <span>{log.table}</span>
                    <span className="text-gray-600">({log.duration}ms)</span>
                  </div>
                  <span className="text-gray-500">
                    {log.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                {log.error && (
                  <div className="mt-1 text-red-600">{log.error}</div>
                )}
                {log.data !== undefined && (
                  <div className="mt-1 text-gray-600">
                    Datos: {log.data} {typeof log.data === 'number' ? 'registros' : ''}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-sm text-gray-500 text-center py-4">
              {isMonitoring ? 'Esperando consultas...' : 'No hay logs de consultas'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SupabaseDebugger
