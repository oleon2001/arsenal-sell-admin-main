import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Cargar variables de entorno
dotenv.config()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

console.log('🔍 Probando conexión con Supabase...')
console.log('URL:', SUPABASE_URL)
console.log('Anon Key:', SUPABASE_ANON_KEY ? '✅ Configurada' : '❌ No configurada')
console.log('Service Key:', SUPABASE_SERVICE_KEY ? '✅ Configurada' : '❌ No configurada')

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Faltan variables de entorno')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
const supabaseAdmin = SUPABASE_SERVICE_KEY ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY) : null

async function testConnection() {
  try {
    console.log('\n📡 Probando conexión...')
    
    // 1. Probar conexión básica
    const { data, error } = await supabase
      .from('companies')
      .select('count')
      .limit(1)
    
    if (error) {
      console.error('❌ Error de conexión:', error.message)
      return
    }
    
    console.log('✅ Conexión exitosa!')
    
    // 2. Probar autenticación
    console.log('\n🔐 Probando autenticación...')
    const { data: authData, error: authError } = await supabase.auth.getSession()
    
    if (authError) {
      console.log('⚠️ No hay sesión activa (normal para pruebas)')
    } else {
      console.log('✅ Sesión válida')
      if (authData.session) {
        console.log('👤 Usuario:', authData.session.user.email)
      }
    }
    
    // 3. Probar consulta de datos con anon key
    console.log('\n📊 Probando consulta de datos (Anon Key)...')
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('*')
      .limit(5)
    
    if (companiesError) {
      console.error('❌ Error consultando companies:', companiesError.message)
    } else {
      console.log(`✅ Companies encontradas: ${companies?.length || 0}`)
      if (companies && companies.length > 0) {
        console.log('📋 Primera compañía:', companies[0].name)
      }
    }
    
    // 4. Probar con Service Role Key (bypass RLS)
    if (supabaseAdmin) {
      console.log('\n🔑 Probando consulta con Service Role Key...')
      const { data: companiesAdmin, error: companiesAdminError } = await supabaseAdmin
        .from('companies')
        .select('*')
        .limit(5)
      
      if (companiesAdminError) {
        console.error('❌ Error con Service Role:', companiesAdminError.message)
      } else {
        console.log(`✅ Companies con Service Role: ${companiesAdmin?.length || 0}`)
        if (companiesAdmin && companiesAdmin.length > 0) {
          console.log('📋 Datos encontrados:')
          companiesAdmin.forEach((company, index) => {
            console.log(`  ${index + 1}. ${company.name} (ID: ${company.id})`)
          })
        }
      }
    } else {
      console.log('⚠️ Service Role Key no configurada - no se puede bypass RLS')
    }
    
    // 5. Probar otras tablas
    console.log('\n📋 Probando otras tablas...')
    const tables = ['profiles', 'customers', 'products', 'warehouses']
    
    for (const table of tables) {
      try {
        const { data: tableData, error: tableError } = await supabase
          .from(table)
          .select('count')
          .limit(1)
        
        if (tableError) {
          console.log(`❌ ${table}: ${tableError.message}`)
        } else {
          console.log(`✅ ${table}: Acceso permitido`)
        }
      } catch (err) {
        console.log(`❌ ${table}: Error de acceso`)
      }
    }
    
    // 6. Probar RLS (Row Level Security)
    console.log('\n🔒 Probando RLS...')
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (profilesError) {
      console.log('⚠️ RLS activo (requiere autenticación):', profilesError.message)
    } else {
      console.log('✅ RLS configurado correctamente')
    }
    
    console.log('\n🎉 Pruebas completadas!')
    
    // 7. Resumen y recomendaciones
    console.log('\n📝 Resumen:')
    if (companies && companies.length > 0) {
      console.log('✅ Datos visibles con anon key')
    } else {
      console.log('❌ No hay datos visibles con anon key')
      if (supabaseAdmin) {
        console.log('💡 Verificando con service role key...')
      } else {
        console.log('💡 Ejecuta: npm run seed:minimal')
      }
    }
    
  } catch (error: any) {
    console.error('❌ Error general:', error.message)
  }
}

testConnection()
