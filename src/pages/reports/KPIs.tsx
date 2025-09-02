import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Users,
  MapPin,
  ShoppingCart,
  DollarSign,
  Target,
  Clock,
  Filter,
  Download,
} from 'lucide-react'
import KpiBar from '@/components/charts/KpiBar'
import KpiLine from '@/components/charts/KpiLine'
import StatCard from '@/components/ui/StatCard'
import { AdminService } from '@/services/adminService'
import { ReportingService } from '@/services/reportingService'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { KPI } from '@/types'
import toast from 'react-hot-toast'

const KPIs: React.FC = () => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [selectedMetric, setSelectedMetric] = useState<string>('visits')
  const { dateRange, users } = useFiltersStore()

  // Fetch KPIs
  const { data: kpisData, isLoading } = useQuery({
    queryKey: ['kpis', period, dateRange, users],
    queryFn: () => AdminService.getKPIs(period),
  })

  // Fetch detailed metrics
  const { data: metricsData } = useQuery({
    queryKey: ['metrics', selectedMetric, dateRange, users],
    queryFn: () => AdminService.getDetailedMetrics({
      metric: selectedMetric,
      date_from: dateRange.start,
      date_to: dateRange.end,
      user_ids: users.length > 0 ? users : undefined,
    }),
  })

  // Fetch users for filter
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-kpis'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  const handleExportReport = async () => {
    try {
      await ReportingService.generatePDFReport('kpis-dashboard', `kpis_${period}_${new Date().toISOString().split('T')[0]}.pdf`)
      toast.success('Reporte generado exitosamente')
    } catch (error) {
      toast.error('Error al generar reporte')
    }
  }

  // Mock data for charts
  const visitsTrendData = [
    { date: '01/08', visitas: 24, meta: 25, conversiones: 18 },
    { date: '02/08', visitas: 28, meta: 25, conversiones: 22 },
    { date: '03/08', visitas: 19, meta: 25, conversiones: 15 },
    { date: '04/08', visitas: 32, meta: 25, conversiones: 28 },
    { date: '05/08', visitas: 26, meta: 25, conversiones: 21 },
    { date: '06/08', visitas: 29, meta: 25, conversiones: 24 },
    { date: '07/08', visitas: 35, meta: 25, conversiones: 30 },
  ]

  const salesByUserData = [
    { name: 'Juan P.', value: 45, target: 40 },
    { name: 'María G.', value: 38, target: 35 },
    { name: 'Carlos R.', value: 52, target: 45 },
    { name: 'Ana L.', value: 29, target: 30 },
    { name: 'Luis M.', value: 41, target: 38 },
  ]

  const efficiencyData = [
    { name: 'Lun', value: 87, target: 85 },
    { name: 'Mar', value: 92, target: 85 },
    { name: 'Mié', value: 79, target: 85 },
    { name: 'Jue', value: 94, target: 85 },
    { name: 'Vie', value: 88, target: 85 },
    { name: 'Sáb', value: 76, target: 85 },
    { name: 'Dom', value: 82, target: 85 },
  ]

  // KPI calculations
  const totalVisits = visitsTrendData.reduce((sum, day) => sum + day.visitas, 0)
  const totalConversions = visitsTrendData.reduce((sum, day) => sum + day.conversiones, 0)
  const conversionRate = totalVisits > 0 ? (totalConversions / totalVisits) * 100 : 0
  const averageEfficiency = efficiencyData.reduce((sum, day) => sum + day.value, 0) / efficiencyData.length

  const mainKpis = [
    {
      title: 'Visitas Totales',
      value: totalVisits,
      change: { value: 12, type: 'increase' as const },
      icon: MapPin,
      color: 'blue' as const,
    },
    {
      title: 'Tasa de Conversión',
      value: `${conversionRate.toFixed(1)}%`,
      change: { value: 5, type: 'increase' as const },
      icon: Target,
      color: 'green' as const,
    },
    {
      title: 'Ventas Promedio',
      value: formatCurrency(1250),
      change: { value: 8, type: 'increase' as const },
      icon: DollarSign,
      color: 'yellow' as const,
    },
    {
      title: 'Eficiencia',
      value: `${averageEfficiency.toFixed(0)}%`,
      change: { value: 2, type: 'decrease' as const },
      icon: BarChart3,
      color: 'purple' as const,
    },
  ]

  const metrics = [
    { id: 'visits', label: 'Visitas', icon: MapPin },
    { id: 'sales', label: 'Ventas', icon: ShoppingCart },
    { id: 'revenue', label: 'Ingresos', icon: DollarSign },
    { id: 'efficiency', label: 'Eficiencia', icon: Target },
    { id: 'time', label: 'Tiempo', icon: Clock },
  ]

  return (
    <div id="kpis-dashboard" className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KPIs y Métricas</h1>
          <p className="text-gray-600">
            Monitorea el rendimiento de tu equipo de ventas
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { key: 'daily', label: 'Diario' },
              { key: 'weekly', label: 'Semanal' },
              { key: 'monthly', label: 'Mensual' },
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

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Desde
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => useFiltersStore.getState().setDateRange(e.target.value, dateRange.end)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Hasta
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => useFiltersStore.getState().setDateRange(dateRange.start, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Usuarios
            </label>
            <select
              multiple
              value={users}
              onChange={(e) => useFiltersStore.getState().setUsers(
                Array.from(e.target.selectedOptions, option => option.value)
              )}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {usersData?.data.filter(u => u.role !== 'ADMIN').map((user) => (
                <option key={user.id} value={user.id}>
                  {user.full_name} ({user.role})
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => useFiltersStore.getState().resetFilters()}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Main KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainKpis.map((kpi, index) => (
          <StatCard
            key={index}
            title={kpi.title}
            value={kpi.value}
            change={kpi.change}
            icon={kpi.icon}
            color={kpi.color}
            loading={isLoading}
          />
        ))}
      </div>

      {/* Metric selector */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Análisis Detallado</h2>
        </div>
        <div className="p-6">
          <div className="flex flex-wrap gap-2 mb-6">
            {metrics.map((metric) => (
              <button
                key={metric.id}
                onClick={() => setSelectedMetric(metric.id)}
                className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedMetric === metric.id
                    ? 'bg-primary-100 text-primary-700 border-primary-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <metric.icon className="w-4 h-4 mr-2" />
                {metric.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trends chart */}
        <KpiLine
          title="Tendencia de Visitas y Conversiones"
          data={visitsTrendData}
          lines={[
            { key: 'visitas', name: 'Visitas', color: '#1e88e5' },
            { key: 'conversiones', name: 'Conversiones', color: '#4caf50' },
            { key: 'meta', name: 'Meta', color: '#ff9800' },
          ]}
          height={300}
        />

        {/* Efficiency chart */}
        <KpiBar
          title="Eficiencia por Día"
          data={efficiencyData}
          height={300}
          color="#8b5cf6"
        />

        {/* Sales by user */}
        <KpiBar
          title="Ventas por Usuario"
          data={salesByUserData}
          height={300}
          color="#10b981"
        />

        {/* Performance summary */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Resumen de Rendimiento
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Mejor Día</p>
                  <p className="text-xs text-gray-500">Jueves - 35 visitas</p>
                </div>
              </div>
              <span className="text-sm font-medium text-green-600">+40%</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Target className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Cumplimiento Meta</p>
                  <p className="text-xs text-gray-500">Semanal</p>
                </div>
              </div>
              <span className="text-sm font-medium text-blue-600">112%</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Mejor Vendedor</p>
                  <p className="text-xs text-gray-500">Carlos R.</p>
                </div>
              </div>
              <span className="text-sm font-medium text-purple-600">52 ventas</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Clock className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Tiempo Promedio</p>
                  <p className="text-xs text-gray-500">Por visita</p>
                </div>
              </div>
              <span className="text-sm font-medium text-yellow-600">23 min</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed metrics table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Métricas Detalladas</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Visitas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Conversiones
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tasa Conversión
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ventas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Eficiencia
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {[
                { name: 'Juan Pérez', visits: 24, conversions: 18, sales: formatCurrency(12450), efficiency: 87 },
                { name: 'María González', visits: 28, conversions: 22, sales: formatCurrency(15630), efficiency: 92 },
                { name: 'Carlos Ruiz', visits: 19, conversions: 15, sales: formatCurrency(9870), efficiency: 89 },
                { name: 'Ana López', visits: 32, conversions: 28, sales: formatCurrency(18940), efficiency: 94 },
                { name: 'Luis Morales', visits: 26, conversions: 21, sales: formatCurrency(13560), efficiency: 88 },
              ].map((user, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary-700">
                          {user.name[0]}
                        </span>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.visits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.conversions}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {((user.conversions / user.visits) * 100).toFixed(1)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.sales}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-primary-500 h-2 rounded-full" 
                          style={{ width: `${user.efficiency}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-900">{user.efficiency}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default KPIs