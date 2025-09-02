import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Users,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate } from '@/lib/utils'

interface Alert {
  id: string
  type: 'warning' | 'error' | 'info'
  title: string
  description: string
  user?: string
  customer?: string
  created_at: string
  resolved: boolean
}

const Alerts: React.FC = () => {
  // Mock alerts data - replace with real API call
  const alerts: Alert[] = [
    {
      id: '1',
      type: 'warning',
      title: 'Usuario fuera de geocerca',
      description: 'Juan Pérez está a 150m del cliente asignado',
      user: 'Juan Pérez',
      customer: 'Tienda Central',
      created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      resolved: false,
    },
    {
      id: '2',
      type: 'error',
      title: 'Visita sin finalizar',
      description: 'Visita iniciada hace 2 horas sin completar',
      user: 'María González',
      customer: 'Farmacia San Juan',
      created_at: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
      resolved: false,
    },
    {
      id: '3',
      type: 'info',
      title: 'Nueva meta alcanzada',
      description: 'Carlos Ruiz superó su meta semanal de visitas',
      user: 'Carlos Ruiz',
      created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      resolved: true,
    },
  ]

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />
      case 'error': return <XCircle className="w-5 h-5 text-red-600" />
      case 'info': return <CheckCircle className="w-5 h-5 text-blue-600" />
      default: return <AlertTriangle className="w-5 h-5 text-gray-600" />
    }
  }

  const getAlertBadgeVariant = (type: string) => {
    switch (type) {
      case 'warning': return 'warning'
      case 'error': return 'error'
      case 'info': return 'info'
      default: return 'default'
    }
  }

  const activeAlerts = alerts.filter(alert => !alert.resolved)
  const resolvedAlerts = alerts.filter(alert => alert.resolved)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alertas y Notificaciones</h1>
          <p className="text-gray-600">
            Monitoreo de incidencias y eventos importantes
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            {activeAlerts.length} alertas activas
          </div>
        </div>
      </div>

      {/* Alert summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Críticas</p>
              <p className="text-xl font-bold text-gray-900">
                {alerts.filter(a => a.type === 'error' && !a.resolved).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Advertencias</p>
              <p className="text-xl font-bold text-gray-900">
                {alerts.filter(a => a.type === 'warning' && !a.resolved).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Información</p>
              <p className="text-xl font-bold text-gray-900">
                {alerts.filter(a => a.type === 'info' && !a.resolved).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Resueltas Hoy</p>
              <p className="text-xl font-bold text-gray-900">
                {alerts.filter(a => a.resolved && 
                  new Date(a.created_at).toDateString() === new Date().toDateString()
                ).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Live map */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Mapa en Tiempo Real
          </h2>
        </div>
        <div className="p-6">
          <LiveMap 
            height="400px" 
            customers={customers?.data || []}
            userIds={selectedUsers.length > 0 ? selectedUsers : undefined}
            showTrails={true}
          />
        </div>
      </div>

      {/* Active alerts */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Alertas Activas ({activeAlerts.length})
          </h2>
        </div>
        <div className="divide-y divide-gray-200">
          {activeAlerts.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
              <p>No hay alertas activas</p>
            </div>
          ) : (
            activeAlerts.map((alert) => (
              <div key={alert.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {getAlertIcon(alert.type)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <p className="text-sm font-medium text-gray-900">
                        {alert.title}
                      </p>
                      <Badge variant={getAlertBadgeVariant(alert.type) as any} size="sm">
                        {alert.type.toUpperCase()}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      {alert.description}
                    </p>
                    
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      {alert.user && (
                        <span className="flex items-center space-x-1">
                          <Users className="w-3 h-3" />
                          <span>{alert.user}</span>
                        </span>
                      )}
                      {alert.customer && (
                        <span className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>{alert.customer}</span>
                        </span>
                      )}
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(alert.created_at, 'time')}</span>
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0">
                    <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                      Resolver
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent activity table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Ubicaciones del Equipo
          </h2>
        </div>
        <div className="p-6">
          <DataTable
            data={locations}
            columns={tableColumns}
            searchPlaceholder="Buscar por usuario..."
            isLoading={locationsLoading}
          />
        </div>
      </div>
    </div>
  )
}

export default Alerts