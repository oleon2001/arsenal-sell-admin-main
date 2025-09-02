import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  MapPin, 
  Users, 
  Target,
  Calendar,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Filter,
  Download,
  Map,
  Grid,
} from 'lucide-react'
import LiveMap from '@/components/map/LiveMap'
import KpiBar from '@/components/charts/KpiBar'
import KpiLine from '@/components/charts/KpiLine'
import DataTable from '@/components/tables/DataTable'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { ReportingService } from '@/services/reportingService'
import { formatDate, formatCurrency } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { ColumnDef } from '@tanstack/react-table'
import type { Customer, UserProfile } from '@/types'
import toast from 'react-hot-toast'

interface CoverageData {
  zone: string
  total_customers: number
  visited_customers: number
  unvisited_customers: number
  coverage_percentage: number
  visits_count: number
  sales_count: number
  revenue: number
  assigned_users: number
  last_visit: string | null
}

interface TerritoryMetrics {
  total_territory: number
  covered_territory: number
  uncovered_territory: number
  coverage_percentage: number
  active_routes: number
  pending_visits: number
}

const Coverage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'map' | 'table'>('map')
  const [selectedZone, setSelectedZone] = useState<string>('')
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d')
  const { dateRange, users } = useFiltersStore()

  // Fetch coverage data
  const { data: coverageData, isLoading } = useQuery({
    queryKey: ['coverage-analysis', period, dateRange, users],
    queryFn: () => AdminService.getCoverageAnalysis({
      period,
      date_from: dateRange.start,
      date_to: dateRange.end,
      user_ids: users.length > 0 ? users : undefined,
    }),
  })

  // Fetch customers for map
  const { data: customersData } = useQuery({
    queryKey: ['customers', 'for-coverage'],
    queryFn: () => AdminService.getCustomers({ page: 0, limit: 1000 }),
  })

  // Fetch users
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-coverage'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  // Mock data for coverage analysis
  const mockCoverageData: CoverageData[] = [
    {
      zone: 'Zona Norte',
      total_customers: 45,
      visited_customers: 38,
      unvisited_customers: 7,
      coverage_percentage: 84.4,
      visits_count: 156,
      sales_count: 89,
      revenue: 125000,
      assigned_users: 3,
      last_visit: new Date().toISOString(),
    },
    {
      zone: 'Zona Sur',
      total_customers: 32,
      visited_customers: 24,
      unvisited_customers: 8,
      coverage_percentage: 75.0,
      visits_count: 98,
      sales_count: 56,
      revenue: 89000,
      assigned_users: 2,
      last_visit: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      zone: 'Centro',
      total_customers: 28,
      visited_customers: 26,
      unvisited_customers: 2,
      coverage_percentage: 92.9,
      visits_count: 124,
      sales_count: 78,
      revenue: 156000,
      assigned_users: 2,
      last_visit: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      zone: 'Zona Este',
      total_customers: 38,
      visited_customers: 29,
      unvisited_customers: 9,
      coverage_percentage: 76.3,
      visits_count: 142,
      sales_count: 85,
      revenue: 134000,
      assigned_users: 3,
      last_visit: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    },
  ]

  const territoryMetrics: TerritoryMetrics = {
    total_territory: 143,
    covered_territory: 117,
    uncovered_territory: 26,
    coverage_percentage: 81.8,
    active_routes: 8,
    pending_visits: 15,
  }

  const coverageTrendData = [
    { date: '01/08', cobertura: 78, visitas: 145, ventas: 89 },
    { date: '08/08', cobertura: 81, visitas: 162, ventas: 98 },
    { date: '15/08', cobertura: 79, visitas: 138, ventas: 76 },
    { date: '22/08', cobertura: 84, visitas: 178, ventas: 112 },
    { date: '29/08', cobertura: 82, visitas: 156, ventas: 94 },
  ]

  const zonePerformanceData = mockCoverageData.map(zone => ({
    name: zone.zone,
    value: zone.coverage_percentage,
    target: 85,
  }))

  const handleExportReport = async () => {
    try {
      await ReportingService.generatePDFReport('coverage-dashboard', `cobertura_${period}_${new Date().toISOString().split('T')[0]}.pdf`)
      toast.success('Reporte de cobertura generado')
    } catch (error) {
      toast.error('Error al generar reporte')
    }
  }

  const getCoverageColor = (percentage: number) => {
    if (percentage >= 90) return 'success'
    if (percentage >= 75) return 'warning'
    return 'error'
  }

  const columns: ColumnDef<CoverageData>[] = [
    {
      accessorKey: 'zone',
      header: 'Zona',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-primary-500 rounded-full" />
          <span className="font-medium text-gray-900">{getValue() as string}</span>
        </div>
      ),
    },
    {
      accessorKey: 'total_customers',
      header: 'Total Clientes',
      cell: ({ getValue }) => (
        <div className="text-center">
          <span className="text-lg font-bold text-gray-900">{getValue() as number}</span>
        </div>
      ),
    },
    {
      accessorKey: 'visited_customers',
      header: 'Visitados',
      cell: ({ getValue }) => (
        <div className="text-center">
          <span className="text-lg font-bold text-green-600">{getValue() as number}</span>
        </div>
      ),
    },
    {
      accessorKey: 'unvisited_customers',
      header: 'Sin Visitar',
      cell: ({ getValue }) => (
        <div className="text-center">
          <span className="text-lg font-bold text-red-600">{getValue() as number}</span>
        </div>
      ),
    },
    {
      accessorKey: 'coverage_percentage',
      header: 'Cobertura',
      cell: ({ getValue }) => {
        const percentage = getValue() as number
        return (
          <div className="flex items-center space-x-2">
            <div className="w-16 bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  percentage >= 90 ? 'bg-green-500' :
                  percentage >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <Badge variant={getCoverageColor(percentage)}>
              {percentage.toFixed(1)}%
            </Badge>
          </div>
        )
      },
    },
    {
      accessorKey: 'revenue',
      header: 'Ingresos',
      cell: ({ getValue }) => (
        <span className="font-medium text-gray-900">
          {formatCurrency(getValue() as number)}
        </span>
      ),
    },
    {
      accessorKey: 'assigned_users',
      header: 'Usuarios',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-gray-400" />
          <span>{getValue() as number}</span>
        </div>
      ),
    },
    {
      accessorKey: 'last_visit',
      header: 'Última Visita',
      cell: ({ getValue }) => {
        const lastVisit = getValue() as string
        return lastVisit ? formatDate(lastVisit, 'time') : 'Nunca'
      },
    },
  ]

  // Filter customers for map based on visit status
  const visitedCustomers = customersData?.data.filter(c => {
    // Mock logic - in reality this would come from visit data
    return Math.random() > 0.2 // 80% visited
  }) || []

  const unvisitedCustomers = customersData?.data.filter(c => {
    // Mock logic - in reality this would come from visit data
    return Math.random() <= 0.2 // 20% unvisited
  }) || []

  return (
    <div id="coverage-dashboard" className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Análisis de Cobertura</h1>
          <p className="text-gray-600">
            Evalúa la cobertura territorial y el desempeño por zona
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'map'
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Map className="w-4 h-4 mr-1 inline" />
              Mapa
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="w-4 h-4 mr-1 inline" />
              Tabla
            </button>
          </div>
          
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { key: '7d', label: '7 días' },
              { key: '30d', label: '30 días' },
              { key: '90d', label: '90 días' },
            ].map((p) => (
              <button
                key={p.key}
                onClick={() => setPeriod(p.key as any)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  period === p.key
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          
          <button
            onClick={handleExportReport}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Territory overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Territorio</p>
              <p className="text-2xl font-bold text-gray-900">{territoryMetrics.total_territory}</p>
            </div>
            <MapPin className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cubierto</p>
              <p className="text-2xl font-bold text-green-600">{territoryMetrics.covered_territory}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sin Cubrir</p>
              <p className="text-2xl font-bold text-red-600">{territoryMetrics.uncovered_territory}</p>
            </div>
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">% Cobertura</p>
              <p className="text-2xl font-bold text-primary-600">{territoryMetrics.coverage_percentage}%</p>
            </div>
            <BarChart3 className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rutas Activas</p>
              <p className="text-2xl font-bold text-blue-600">{territoryMetrics.active_routes}</p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pendientes</p>
              <p className="text-2xl font-bold text-yellow-600">{territoryMetrics.pending_visits}</p>
            </div>
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      {viewMode === 'map' ? (
        /* Map view */
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Mapa de Cobertura Territorial
              </h2>
              
              {/* Legend */}
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                  <span>Visitados ({visitedCustomers.length})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                  <span>Sin visitar ({unvisitedCustomers.length})</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <span>Usuarios activos</span>
                </div>
              </div>
            </div>
          </div>
          <div className="p-6">
            <LiveMap 
              height="500px"
              customers={customersData?.data || []}
              userIds={users.length > 0 ? users : undefined}
              showTrails={true}
            />
          </div>
        </div>
      ) : (
        /* Table view */
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Análisis por Zona
            </h2>
          </div>
          
          <div className="p-6">
            <DataTable
              data={mockCoverageData}
              columns={columns}
              isLoading={isLoading}
              searchPlaceholder="Buscar zonas..."
            />
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coverage trend */}
        <KpiLine
          title="Tendencia de Cobertura"
          data={coverageTrendData}
          lines={[
            { key: 'cobertura', name: 'Cobertura (%)', color: '#1e88e5' },
            { key: 'visitas', name: 'Visitas', color: '#4caf50' },
          ]}
          height={300}
        />

        {/* Zone performance */}
        <KpiBar
          title="Desempeño por Zona"
          data={zonePerformanceData}
          height={300}
          color="#8b5cf6"
        />
      </div>

      {/* Performance insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Zonas de Alto Rendimiento
          </h3>
          <div className="space-y-3">
            {mockCoverageData
              .filter(zone => zone.coverage_percentage >= 85)
              .map((zone) => (
                <div key={zone.zone} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium text-gray-900">{zone.zone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium text-green-600">
                      {zone.coverage_percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Zonas que Necesitan Atención
          </h3>
          <div className="space-y-3">
            {mockCoverageData
              .filter(zone => zone.coverage_percentage < 80)
              .map((zone) => (
                <div key={zone.zone} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full" />
                    <span className="text-sm font-medium text-gray-900">{zone.zone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <TrendingDown className="w-4 h-4 text-red-500" />
                    <span className="text-sm font-medium text-red-600">
                      {zone.coverage_percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Recomendaciones
          </h3>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2" />
              <div>
                <p className="text-sm font-medium text-gray-900">Reforzar Zona Sur</p>
                <p className="text-xs text-gray-600">Asignar un vendedor adicional</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2" />
              <div>
                <p className="text-sm font-medium text-gray-900">Optimizar rutas</p>
                <p className="text-xs text-gray-600">Revisar planificación semanal</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
              <div>
                <p className="text-sm font-medium text-gray-900">Mantener Centro</p>
                <p className="text-xs text-gray-600">Excelente desempeño</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Coverage