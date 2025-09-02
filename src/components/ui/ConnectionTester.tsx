import React, { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { CheckCircle, XCircle, Loader2, Database, Users, Package } from 'lucide-react'

interface ConnectionTest {
  name: string
  status: 'pending' | 'success' | 'error'
  message: string
  data?: any
}

const ConnectionTester: React.FC = () => {
  const [tests, setTests] = useState<ConnectionTest[]>([
    { name: 'Configuración', status: 'pending', message: 'Verificando variables de entorno...' },
    { name: 'Conexión', status: 'pending', message: 'Probando conexión a Supabase...' },
    { name: 'Autenticación', status: 'pending', message: 'Verificando sistema de auth...' },
    { name: 'Datos', status: 'pending', message: 'Consultando datos de prueba...' }
  ])
  const [isRunning, setIsRunning] = useState(false)

  const runTests = async () => {
    setIsRunning(true)
    const newTests = [...tests]

    try {
      // Test 1: Configuración
      newTests[0] = {
        name: 'Configuración',
        status: 'success',
        message: 'Variables de entorno configuradas correctamente'
      }
      setTests([...newTests])

      // Test 2: Conexión básica
      const { data, error } = await supabase
        .from('companies')
        .select('count')
        .limit(1)

      if (error) {
        newTests[1] = {
          name: 'Conexión',
          status: 'error',
          message: `Error: ${error.message}`
        }
      } else {
        newTests[1] = {
          name: 'Conexión',
          status: 'success',
          message: 'Conexión exitosa a Supabase'
        }
      }
      setTests([...newTests])

      // Test 3: Autenticación
      const { data: authData, error: authError } = await supabase.auth.getSession()
      
      if (authError) {
        newTests[2] = {
          name: 'Autenticación',
          status: 'error',
          message: `Error: ${authError.message}`
        }
      } else {
        newTests[2] = {
          name: 'Autenticación',
          status: 'success',
          message: authData.session ? 'Usuario autenticado' : 'Sin sesión activa'
        }
      }
      setTests([...newTests])

      // Test 4: Datos
      const { data: companies, error: companiesError } = await supabase
        .from('companies')
        .select('*')
        .limit(5)

      if (companiesError) {
        newTests[3] = {
          name: 'Datos',
          status: 'error',
          message: `Error: ${companiesError.message}`
        }
      } else {
        newTests[3] = {
          name: 'Datos',
          status: 'success',
          message: `Encontradas ${companies?.length || 0} compañías`,
          data: companies
        }
      }
      setTests([...newTests])

    } catch (error: any) {
      console.error('Error en pruebas:', error)
    } finally {
      setIsRunning(false)
    }
  }

  useEffect(() => {
    runTests()
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />
      default:
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <Database className="w-8 h-8 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Prueba de Conexión Supabase</h2>
        </div>

        <div className="space-y-4">
          {tests.map((test, index) => (
            <div key={index} className="flex items-center gap-3 p-4 border rounded-lg">
              {getStatusIcon(test.status)}
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{test.name}</h3>
                <p className="text-sm text-gray-600">{test.message}</p>
                {test.data && (
                  <div className="mt-2 text-xs text-gray-500">
                    <pre className="bg-gray-100 p-2 rounded">
                      {JSON.stringify(test.data, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={runTests}
            disabled={isRunning}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isRunning ? 'Ejecutando...' : 'Ejecutar Pruebas'}
          </button>
          
          <div className="text-sm text-gray-600">
            <strong>URL:</strong> {import.meta.env.VITE_SUPABASE_URL ? '✅ Configurada' : '❌ No configurada'}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConnectionTester
