import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { CheckCircle, XCircle, Loader2, Database, Users } from 'lucide-react'

const CustomersDebugger: React.FC = () => {
  const { data: customers, error, isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .limit(10)
      
      if (error) throw error
      return data
    }
  })

  if (isLoading) {
    return (
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
          <span className="text-blue-800">Cargando clientes...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-center gap-2">
          <XCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-800">Error cargando clientes: {error.message}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 bg-green-50 border border-green-200 rounded-lg mb-6">
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle className="w-5 h-5 text-green-600" />
        <span className="text-green-800 font-medium">Debug: Datos de Clientes</span>
      </div>
      
      <div className="text-sm text-green-700">
        <p><strong>Total de clientes:</strong> {customers?.length || 0}</p>
        
        {customers && customers.length > 0 && (
          <div className="mt-2">
            <p><strong>Primer cliente:</strong></p>
            <pre className="bg-white p-2 rounded text-xs overflow-auto">
              {JSON.stringify(customers[0], null, 2)}
            </pre>
          </div>
        )}
        
        {(!customers || customers.length === 0) && (
          <p className="text-yellow-700">
            ⚠️ No hay clientes en la base de datos. Ejecuta: npm run seed:minimal
          </p>
        )}
      </div>
    </div>
  )
}

export default CustomersDebugger
