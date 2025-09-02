import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Link2, 
  Settings, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  ExternalLink,
  Key,
  Database,
  Mail,
  Smartphone,
} from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import toast from 'react-hot-toast'

interface Integration {
  id: string
  name: string
  description: string
  icon: React.ElementType
  status: 'connected' | 'disconnected' | 'error'
  lastSync?: string
  config?: Record<string, any>
}

const Integrations: React.FC = () => {
  const queryClient = useQueryClient()
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false)

  // Mock integrations data
  const integrations: Integration[] = [
    {
      id: 'erp-sap',
      name: 'SAP ERP',
      description: 'Sincronización con sistema SAP para productos y clientes',
      icon: Database,
      status: 'disconnected',
    },
    {
      id: 'crm-salesforce',
      name: 'Salesforce CRM',
      description: 'Integración con Salesforce para gestión de clientes',
      icon: Link2,
      status: 'connected',
      lastSync: new Date().toISOString(),
    },
    {
      id: 'email-resend',
      name: 'Resend Email',
      description: 'Envío automático de emails y notificaciones',
      icon: Mail,
      status: 'connected',
      lastSync: new Date().toISOString(),
    },
    {
      id: 'sms-twilio',
      name: 'Twilio SMS',
      description: 'Envío de SMS y notificaciones móviles',
      icon: Smartphone,
      status: 'error',
      lastSync: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'maps-google',
      name: 'Google Maps',
      description: 'Servicios de mapas y geocodificación',
      icon: ExternalLink,
      status: 'connected',
      lastSync: new Date().toISOString(),
    },
  ]

  const handleConfigure = (integration: Integration) => {
    setSelectedIntegration(integration)
    setIsConfigModalOpen(true)
  }

  const handleTest = async (integrationId: string) => {
    try {
      // Implement test connection logic
      toast.success('Conexión probada exitosamente')
    } catch (error) {
      toast.error('Error al probar conexión')
    }
  }

  const handleDisconnect = async (integrationId: string) => {
    if (window.confirm('¿Estás seguro de desconectar esta integración?')) {
      try {
        // Implement disconnect logic
        toast.success('Integración desconectada')
      } catch (error) {
        toast.error('Error al desconectar')
      }
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected':
        return <Badge variant="success">Conectado</Badge>
      case 'error':
        return <Badge variant="error">Error</Badge>
      default:
        return <Badge variant="default">Desconectado</Badge>
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Integraciones</h1>
          <p className="text-gray-600">
            Conecta Arsenal Sell con tus sistemas externos
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Integraciones</p>
              <p className="text-2xl font-bold text-gray-900">{integrations.length}</p>
            </div>
            <Link2 className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Conectadas</p>
              <p className="text-2xl font-bold text-gray-900">
                {integrations.filter(i => i.status === 'connected').length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Con Errores</p>
              <p className="text-2xl font-bold text-gray-900">
                {integrations.filter(i => i.status === 'error').length}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Integrations grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((integration) => (
          <div key={integration.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                    <integration.icon className="w-6 h-6 text-gray-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                    {getStatusBadge(integration.status)}
                  </div>
                </div>
                {getStatusIcon(integration.status)}
              </div>
              
              <p className="text-sm text-gray-600 mb-4">
                {integration.description}
              </p>
              
              {integration.lastSync && (
                <p className="text-xs text-gray-500 mb-4">
                  Última sincronización: {new Date(integration.lastSync).toLocaleString()}
                </p>
              )}
              
              <div className="flex space-x-2">
                <button
                  onClick={() => handleConfigure(integration)}
                  className="flex-1 px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-lg hover:bg-primary-100"
                >
                  <Settings className="w-4 h-4 mr-1 inline" />
                  Configurar
                </button>
                
                {integration.status === 'connected' && (
                  <>
                    <button
                      onClick={() => handleTest(integration.id)}
                      className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Probar
                    </button>
                    <button
                      onClick={() => handleDisconnect(integration.id)}
                      className="px-3 py-2 text-sm font-medium text-red-700 border border-red-300 rounded-lg hover:bg-red-50"
                    >
                      Desconectar
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* API Keys section */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Configuración de APIs
          </h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Google Maps API Key
              </label>
              <div className="flex space-x-2">
                <input
                  type="password"
                  defaultValue="AIzaSyA5X9eJe3Ih4Yfo4txSQzScZmVZpoO8mf8"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Key className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resend API Key
              </label>
              <div className="flex space-x-2">
                <input
                  type="password"
                  placeholder="re_xxxxxxxxxx"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button className="px-3 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Key className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Configuration modal */}
      <Modal
        isOpen={isConfigModalOpen}
        onClose={() => {
          setIsConfigModalOpen(false)
          setSelectedIntegration(null)
        }}
        title={`Configurar ${selectedIntegration?.name}`}
        size="lg"
      >
        {selectedIntegration && (
          <IntegrationConfig
            integration={selectedIntegration}
            onClose={() => {
              setIsConfigModalOpen(false)
              setSelectedIntegration(null)
            }}
            onSave={() => {
              setIsConfigModalOpen(false)
              setSelectedIntegration(null)
              queryClient.invalidateQueries({ queryKey: ['integrations'] })
            }}
          />
        )}
      </Modal>
    </div>
  )
}

const IntegrationConfig: React.FC<{
  integration: Integration
  onClose: () => void
  onSave: () => void
}> = ({ integration, onClose, onSave }) => {
  const [config, setConfig] = useState({
    apiKey: '',
    endpoint: '',
    username: '',
    password: '',
    syncInterval: '30',
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Implement save configuration logic
      toast.success('Configuración guardada')
      onSave()
    } catch (error) {
      toast.error('Error al guardar configuración')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
          <integration.icon className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{integration.name}</h3>
          <p className="text-sm text-gray-600">{integration.description}</p>
        </div>
      </div>

      {integration.id === 'erp-sap' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Servidor SAP
            </label>
            <input
              type="text"
              value={config.endpoint}
              onChange={(e) => setConfig({ ...config, endpoint: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="https://sap.empresa.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuario
              </label>
              <input
                type="text"
                value={config.username}
                onChange={(e) => setConfig({ ...config, username: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={config.password}
                onChange={(e) => setConfig({ ...config, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        </>
      )}

      {integration.id === 'email-resend' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            API Key de Resend
          </label>
          <input
            type="password"
            value={config.apiKey}
            onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="re_xxxxxxxxxx"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Intervalo de Sincronización (minutos)
        </label>
        <select
          value={config.syncInterval}
          onChange={(e) => setConfig({ ...config, syncInterval: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="15">15 minutos</option>
          <option value="30">30 minutos</option>
          <option value="60">1 hora</option>
          <option value="240">4 horas</option>
          <option value="1440">24 horas</option>
        </select>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {isLoading ? 'Guardando...' : 'Guardar y Conectar'}
        </button>
      </div>
    </form>
  )
}

export default Integrations