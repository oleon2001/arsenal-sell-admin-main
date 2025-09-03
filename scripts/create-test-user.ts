import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Cargar variables de entorno
dotenv.config()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Faltan variables de entorno')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function createTestUser() {
  try {
    console.log('🚀 Creando usuario de prueba...')
    
    // 1. Crear usuario en auth
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: 'test@arsenal.com',
      password: 'test123',
      email_confirm: true
    })
    
    if (authError) {
      console.error('❌ Error creando usuario:', authError.message)
      return
    }
    
    console.log('✅ Usuario creado:', authUser.user?.email)
    
    // 2. Obtener la primera compañía
    const { data: companies } = await supabase
      .from('companies')
      .select('*')
      .limit(1)
    
    if (!companies || companies.length === 0) {
      console.error('❌ No hay compañías disponibles')
      return
    }
    
    // 3. Crear perfil
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authUser.user!.id,
        company_id: companies[0].id,
        full_name: 'Usuario de Prueba',
        role: 'ADMIN',
        is_active: true
      })
      .select()
      .single()
    
    if (profileError) {
      console.error('❌ Error creando perfil:', profileError.message)
      return
    }
    
    console.log('✅ Perfil creado:', profile.full_name)
    
    console.log('\n🎉 Usuario de prueba creado exitosamente!')
    console.log('\n🔑 Credenciales:')
    console.log('Email: test@arsenal.com')
    console.log('Password: test123')
    console.log('\n💡 Ahora puedes hacer login en: http://localhost:3000/auth/signin')
    
  } catch (error: any) {
    console.error('❌ Error general:', error.message)
  }
}

createTestUser()


