import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'
import dotenv from 'dotenv'

// Cargar variables de entorno
dotenv.config()

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!SUPABASE_URL) throw new Error('Falta VITE_SUPABASE_URL en el .env')
if (!SUPABASE_SERVICE_KEY) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en el .env')

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

interface TestData {
  companies: any[]
  warehouses: any[]
  profiles: any[]
  customers: any[]
  products: any[]
  inventories: any[]
}

const testData: TestData = {
  companies: [],
  warehouses: [],
  profiles: [],
  customers: [],
  products: [],
  inventories: []
}

// Crear datos de prueba mínimos
const createMinimalTestData = async () => {
  console.log('🚀 Creando datos de prueba mínimos...')

  try {
    // 1. Crear compañía
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .insert({
        name: 'Empresa de Prueba Arsenal'
      })
      .select()
      .single()

    if (companyError) throw companyError
    testData.companies.push(company)
    console.log('✅ Compañía creada:', company.name)

    // 2. Crear almacén
    const { data: warehouse, error: warehouseError } = await supabase
      .from('warehouses')
      .insert({
        company_id: company.id,
        name: 'Almacén Central',
        address: 'Av. Principal 123, CDMX'
      })
      .select()
      .single()

    if (warehouseError) throw warehouseError
    testData.warehouses.push(warehouse)
    console.log('✅ Almacén creado:', warehouse.name)

    // 3. Crear usuario admin
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email: 'admin@arsenal.com',
      password: 'admin123',
      email_confirm: true,
      user_metadata: { 
        full_name: 'Administrador Sistema',
        role: 'ADMIN',
        company_id: company.id 
      }
    })

    if (authError) throw authError

    // Crear perfil
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authUser.user!.id,
        company_id: company.id,
        full_name: 'Administrador Sistema',
        role: 'ADMIN',
        is_active: true
      })
      .select()
      .single()

    if (profileError) throw profileError
    testData.profiles.push(profile)
    console.log('✅ Usuario admin creado:', profile.full_name)

    // 4. Crear cliente
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .insert({
        company_id: company.id,
        code: 'CLI-001',
        name: 'Cliente Demo',
        email: 'cliente@demo.com',
        phone: '555-0123',
        address: 'Calle Demo 123, CDMX',
        location: {
          type: 'Point',
          coordinates: [-99.1332, 19.4326] // CDMX
        },
        geo_accuracy_m: 10,
        created_by: profile.id
      })
      .select()
      .single()

    if (customerError) throw customerError
    testData.customers.push(customer)
    console.log('✅ Cliente creado:', customer.name)

    // 5. Crear producto
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        company_id: company.id,
        sku: 'PROD-001',
        name: 'Producto Demo',
        unit: 'PZA',
        tax: 0.16,
        active: true
      })
      .select()
      .single()

    if (productError) throw productError
    testData.products.push(product)
    console.log('✅ Producto creado:', product.name)

    // 6. Crear inventario
    const { data: inventory, error: inventoryError } = await supabase
      .from('inventories')
      .insert({
        company_id: company.id,
        warehouse_id: warehouse.id,
        product_id: product.id,
        current_stock: 100,
        reserved_stock: 0,
        available_stock: 100,
        min_stock: 10,
        max_stock: 500,
        reorder_point: 20,
        unit_cost: 50.00,
        last_updated: new Date().toISOString()
      })
      .select()
      .single()

    if (inventoryError) throw inventoryError
    testData.inventories.push(inventory)
    console.log('✅ Inventario creado')

    console.log('\n🎉 Datos de prueba mínimos creados exitosamente!')
    console.log('\n📊 Resumen:')
    console.log(`- Compañías: ${testData.companies.length}`)
    console.log(`- Almacenes: ${testData.warehouses.length}`)
    console.log(`- Usuarios: ${testData.profiles.length}`)
    console.log(`- Clientes: ${testData.customers.length}`)
    console.log(`- Productos: ${testData.products.length}`)
    console.log(`- Inventario: ${testData.inventories.length}`)

    console.log('\n🔑 Credenciales de acceso:')
    console.log('Admin: admin@arsenal.com / admin123')

  } catch (error: any) {
    console.error('❌ Error creando datos de prueba:', error.message)
    throw error
  }
}

// Función principal
const main = async () => {
  try {
    await createMinimalTestData()
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

// Ejecutar si es llamado directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

export { createMinimalTestData }
