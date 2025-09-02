import React from 'react'
import SupabaseDebugger from '@/components/ui/SupabaseDebugger'
import ConnectionTester from '@/components/ui/ConnectionTester'

const DebugPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Diagnóstico de Supabase</h1>
          <p className="text-gray-600">
            Verifica la conexión y los datos que se están recibiendo de Supabase
          </p>
        </div>
        
        {/* Prueba de Conexión Simple */}
        <div className="mb-8">
          <ConnectionTester />
        </div>
        
        {/* Debugger Completo */}
        <SupabaseDebugger />
      </div>
    </div>
  )
}

export default DebugPage
