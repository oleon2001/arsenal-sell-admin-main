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

// Crear datos de prueba
const createTestData = async () => {
  console.log('🚀 Creando datos de prueba...')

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

    // 2. Crear almacenes
    const warehouses = [
      { name: 'Almacén Central', address: 'Av. Principal 123, CDMX' }
      // Removidos los otros 2 almacenes
    ]

    for (const warehouse of warehouses) {
      const { data: newWarehouse, error: warehouseError } = await supabase
        .from('warehouses')
        .insert({
          company_id: company.id,
          name: warehouse.name,
          address: warehouse.address
        })
        .select()
        .single()

      if (warehouseError) throw warehouseError
      testData.warehouses.push(newWarehouse)
    }
    console.log('✅ Almacenes creados:', testData.warehouses.length)

    // 3. Crear usuarios de prueba
    const users = [
      {
        email: 'admin@arsenal.com',
        password: 'admin123',
        full_name: 'Administrador Sistema',
        role: 'ADMIN' as const
      },
      {
        email: 'supervisor@arsenal.com',
        password: 'super123',
        full_name: 'Supervisor General',
        role: 'SUPERVISOR' as const
      },
      {
        email: 'vendedor@arsenal.com',
        password: 'vend123',
        full_name: 'Vendedor Ejemplo',
        role: 'VENDEDOR' as const
      }
    ]

    for (const user of users) {
      // Crear usuario en auth
      const { data: authUser, error: authError } = await supabase.auth.signUp({
        email: user.email,
        password: user.password
      })

      if (authError) throw authError

      // Crear perfil
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: authUser.user!.id,
          company_id: company.id,
          full_name: user.full_name,
          role: user.role,
          is_active: true
        })
        .select()
        .single()

      if (profileError) throw profileError
      testData.profiles.push(profile)
    }
    console.log('✅ Usuarios creados:', testData.profiles.length)

    // 4. Crear clientes
    const customers: any[] = []
    for (let i = 0; i < 1; i++) { 
      customers.push({
        company_id: company.id,
        code: `CLI-${String(i + 1).padStart(3, '0')}`,
        name: faker.company.name(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        address: faker.location.streetAddress(),
        location: {
          type: 'Point',
          coordinates: [
            faker.location.longitude({ min: -99.5, max: -98.5 }),
            faker.location.latitude({ min: 19.0, max: 19.8 })
          ]
        },
        geo_accuracy_m: faker.number.int({ min: 5, max: 50 }),
        created_by: testData.profiles[0].id
      })
    }

    for (const customer of customers) {
      const { data: newCustomer, error: customerError } = await supabase
        .from('customers')
        .insert(customer)
        .select()
        .single()

      if (customerError) throw customerError
      testData.customers.push(newCustomer)
    }
    console.log('✅ Clientes creados:', testData.customers.length)

    // 5. Crear productos
    const products: any[] = []
    for (let i = 0; i < 1; i++) { // Cambiado de 15 a 1
      products.push({
        company_id: company.id,
        sku: `PROD-${String(i + 1).padStart(3, '0')}`,
        name: faker.commerce.productName(),
        unit: faker.helpers.arrayElement(['PZA', 'KG', 'L', 'M']),
        tax: faker.number.float({ min: 0, max: 0.16, fractionDigits: 2 }),
        active: true
      })
    }

    for (const product of products) {
      const { data: newProduct, error: productError } = await supabase
        .from('products')
        .insert(product)
        .select()
        .single()

      if (productError) throw productError
      testData.products.push(newProduct)
    }
    console.log('✅ Productos creados:', testData.products.length)

    // 6. Crear inventario inicial
    for (const warehouse of testData.warehouses) {
      for (const product of testData.products) {
        const { data: inventory, error: inventoryError } = await supabase
          .from('inventories')
          .insert({
            company_id: company.id,
            warehouse_id: warehouse.id,
            product_id: product.id,
            current_stock: faker.number.int({ min: 0, max: 1000 }),
            reserved_stock: 0,
            available_stock: faker.number.int({ min: 0, max: 1000 }),
            min_stock: faker.number.int({ min: 10, max: 100 }),
            max_stock: faker.number.int({ min: 200, max: 2000 }),
            reorder_point: faker.number.int({ min: 20, max: 150 }),
            unit_cost: parseFloat(faker.commerce.price({ min: 10, max: 500 })),
            last_updated: new Date().toISOString()
          })
          .select()
          .single()

        if (inventoryError) throw inventoryError
        testData.inventories.push(inventory)
      }
    }
    console.log('✅ Inventario creado:', testData.inventories.length)

    console.log('\n🎉 Datos de prueba creados exitosamente!')
    console.log('\n📊 Resumen:')
    console.log(`- Compañías: ${testData.companies.length}`)
    console.log(`- Almacenes: ${testData.warehouses.length}`)
    console.log(`- Usuarios: ${testData.profiles.length}`)
    console.log(`- Clientes: ${testData.customers.length}`)
    console.log(`- Productos: ${testData.products.length}`)
    console.log(`- Inventario: ${testData.inventories.length}`)

    console.log('\n🔑 Credenciales de acceso:')
    console.log('Admin: admin@arsenal.com / admin123')
    console.log('Supervisor: supervisor@arsenal.com / super123')
    console.log('Vendedor: vendedor@arsenal.com / vend123')

  } catch (error: any) {
    console.error('❌ Error creando datos de prueba:', error.message)
    throw error
  }
}

// Función principal
const main = async () => {
  try {
    await createTestData()
  } catch (error) {
    console.error('Error:', error)
    process.exit(1)
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main()
}

export { createTestData }
