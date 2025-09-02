// scripts/seed.ts
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!SUPABASE_URL) throw new Error('Falta SUPABASE_URL en el .env')
if (!SUPABASE_SERVICE_KEY) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en el .env')

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

type UUID = string
type Role = 'ADMIN' | 'SUPERVISOR' | 'VENDEDOR' | 'REPARTIDOR'
type VisitPurpose = 'VENTA'|'COBRO'|'ENTREGA'|'VISITA'|'AUDITORIA'|'DEVOLUCION'|'OTRO'
type OrderStatus = 'DRAFT'|'SENT'|'APPROVED'|'DELIVERED'|'CANCELLED'

interface Company { id: UUID; name: string }
interface ProfileSeed {
  full_name: string
  email: string
  phone?: string
  role: Role
  is_active: boolean
}

// Simplificar todas las interfaces
interface ProfileRow {
  id: UUID
  company_id: UUID
  full_name: string
  phone?: string
  role: Role
  is_active: boolean
}

interface Customer {
  id: UUID
  company_id: UUID
  code: string
  name: string
  email: string
  phone: string
  address: string
  location: string
  created_by: UUID
}

interface Product {
  id: UUID
  company_id: UUID
  sku: string
  name: string
  unit: string
  tax: number
  active: boolean
}

interface Order {
  id: UUID
  company_id: UUID
  customer_id: UUID
  user_id: UUID
  status: OrderStatus
  subtotal: number
  tax_total: number
  discount_total: number
  grand_total: number
  created_at: string
}

// Helper functions
const rand = {
  coordNear([lon, lat]: [number, number]): [number, number] {
    const dLon = faker.number.float({ min: -0.001, max: 0.001 })
    const dLat = faker.number.float({ min: -0.001, max: 0.001 })
    return [lon + dLon, lat + dLat]
  },
  toEWKT(lon: number, lat: number) {
    return `SRID=4326;POINT(${lon} ${lat})`
  }
}

async function clearDatabase() {
  console.log('🧹 Limpiando tablas...')
  const tables = [
    'visit_photos', 'visit_signatures', 'visits', 'order_items',
    'deliveries', 'payments', 'returns', 'orders', 'customers',
    'products', 'profiles', 'companies'
  ]
  
  for (const table of tables) {
    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000')
      
      if (error && error.code !== 'PGRST116') {
        console.warn(`⚠️  ${table}: ${error.message}`)
      } else {
        console.log(`  ✅ ${table}`)
      }
    } catch (err) {
      console.warn(`⚠️  ${table}: Error`, err)
    }
  }
}

async function findUserByEmail(email: string) {
  const perPage = 1000
  let page = 1
  for (;;) {
    const res = await supabase.auth.admin.listUsers({ page, perPage })
    if (res.error) throw res.error
    const user = res.data?.users.find(u => u.email?.toLowerCase() === email.toLowerCase())
    if (user) return user
    if (!res.data || res.data.users.length < perPage) return null
    page += 1
  }
}

async function findProfileById(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', userId)
    .maybeSingle()
  
  if (error) throw error
  return data
}

async function createAuthUsers(company: Company, seeds: ProfileSeed[]) {
  console.log('👤 Creando usuarios...')
  const out: { id: UUID; email: string; role: Role; shouldCreateProfile: boolean }[] = []

  for (const s of seeds) {
    const existingUser = await findUserByEmail(s.email)
    if (existingUser) {
      console.log(`  ✅ ${s.email}: Existe`)
      const existingProfile = await findProfileById(existingUser.id)
      const shouldCreateProfile = !existingProfile
      
      out.push({ 
        id: existingUser.id, 
        email: s.email, 
        role: s.role, 
        shouldCreateProfile 
      })
      continue
    }

    const password = faker.internet.password({ length: 12 })
    const { data, error } = await supabase.auth.admin.createUser({
      email: s.email,
      password,
      email_confirm: true,
      user_metadata: { full_name: s.full_name, role: s.role, company_id: company.id }
    })

    if (error) throw new Error(`Error creando ${s.email}: ${error.message}`)
    if (!data.user) throw new Error(`Sin respuesta creando ${s.email}`)
    
    console.log(`  ➕ ${s.email}: Creado`)
    out.push({ 
      id: data.user.id, 
      email: s.email, 
      role: s.role, 
      shouldCreateProfile: true 
    })
  }

  return out
}

async function main() {
  console.log('🌱 Iniciando seed...')
  const args = process.argv.slice(2)
  const doClean = args.includes('--clean')

  try {
    if (doClean) {
      await clearDatabase()
      console.log('✅ Limpieza completa\n')
    }
    
    console.log('📊 Generando datos...')

    // 1) Company
    const company: Company = {
      id: faker.string.uuid(),
      name: 'Empresa Demo'
    }

    // 2) Seeds de perfiles
    const profileSeeds: ProfileSeed[] = [
      { full_name: 'Admin Usuario', email: 'admin@arsenal-sell.com', role: 'ADMIN', is_active: true },
      ...Array.from({ length: 10 }).map(() => ({
        full_name: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        role: faker.helpers.arrayElement<Role>(['VENDEDOR','REPARTIDOR','SUPERVISOR']),
        is_active: true
      }))
    ]

    // 3) Crear usuarios
    const authUsersData = await createAuthUsers(company, profileSeeds)
    const authUsers = authUsersData.map(u => ({ id: u.id, email: u.email, role: u.role }))
    const usersNeedingProfiles = authUsersData.filter(u => u.shouldCreateProfile)

    // 4) Profiles
    const profiles: ProfileRow[] = usersNeedingProfiles.map((u) => {
      const seed = profileSeeds.find(s => s.email === u.email)!
      return {
        id: u.id,
        company_id: company.id,
        full_name: seed.full_name,
        phone: seed.phone,
        role: seed.role,
        is_active: seed.is_active
      }
    })

    console.log(`  📝 ${profiles.length} perfiles nuevos de ${authUsers.length} usuarios`)

    // 5) IDs para relaciones
    const allUserIds = authUsers.map(u => u.id)
    const sellerIds = authUsers.filter(u => u.role === 'VENDEDOR').map(u => u.id)
    if (sellerIds.length === 0) sellerIds.push(allUserIds[0])

    // 6) Customers
    const customers: Customer[] = Array.from({ length: 100 }).map(() => {
      const lon = faker.location.longitude({ min: -99.3, max: -99.0 })
      const lat = faker.location.latitude({ min: 19.2, max: 19.6 })
      return {
        id: faker.string.uuid(),
        company_id: company.id,
        code: faker.string.alphanumeric(6).toUpperCase(),
        name: faker.company.name(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        address: faker.location.streetAddress(),
        location: rand.toEWKT(lon, lat),
        created_by: faker.helpers.arrayElement(sellerIds.length > 0 ? sellerIds : allUserIds)
      }
    })

    // 7) Products
    const products: Product[] = Array.from({ length: 50 }).map(() => ({
      id: faker.string.uuid(),
      company_id: company.id,
      sku: faker.string.alphanumeric(8).toUpperCase(),
      name: faker.commerce.productName(),
      unit: faker.helpers.arrayElement(['pza','kg','lt','caja','m']),
      tax: faker.helpers.arrayElement([0, 8, 16]),
      active: faker.datatype.boolean({ probability: 0.9 })
    }))

    // 8) Orders
    const orders: Order[] = Array.from({ length: 200 }).map(() => {
      const subtotal = faker.number.float({ min: 100, max: 5000, fractionDigits: 2 })
      const taxTotal = +(subtotal * 0.16).toFixed(2)
      const discountTotal = faker.number.float({ min: 0, max: subtotal * 0.1, fractionDigits: 2 })
      const grandTotal = +(subtotal + taxTotal - discountTotal).toFixed(2)

      return {
        id: faker.string.uuid(),
        company_id: company.id,
        customer_id: faker.helpers.arrayElement(customers).id,
        user_id: faker.helpers.arrayElement(sellerIds.length > 0 ? sellerIds : allUserIds),
        status: faker.helpers.arrayElement<OrderStatus>(['DRAFT','SENT','APPROVED','DELIVERED','CANCELLED']),
        subtotal,
        tax_total: taxTotal,
        discount_total: discountTotal,
        grand_total: grandTotal,
        created_at: faker.date.recent({ days: 30 }).toISOString()
      }
    })

    console.log('💾 Insertando datos...')

    // Helper de inserción ULTRA SIMPLE
    const insert = async (table: string, data: any[]) => {
      if (!data || data.length === 0) {
        console.log(`  ⏭️  ${table}: Sin datos`)
        return
      }
      
      const { error } = await supabase.from(table).insert(data)
      if (error) {
        console.error(`❌ Error en ${table}:`, error)
        throw new Error(`[${table}] ${error.message}`)
      }
      console.log(`  ✅ ${table}: ${data.length} registros`)
    }

    // Insertar todo excepto visits
    await insert('companies', [company])
    if (profiles.length > 0) {
      await insert('profiles', profiles)
    }
    await insert('customers', customers)
    await insert('products', products)
    await insert('orders', orders)

    // VISITS - El problema está aquí. Vamos a hacer múltiples intentos
    console.log('🎯 Intentando visits...')
    
    const baseVisit = {
      id: faker.string.uuid(),
      company_id: company.id,
      customer_id: customers[0].id,
      user_id: allUserIds[0],
      purpose: 'VENTA',
      started_at: new Date().toISOString(),
      finished_at: null,
      checkin: null,
      checkout: null,
      notes: 'test',
      is_synced: true
    }

    // Intento 1: Básico
    console.log('  🧪 Intento 1: Básico...')
    try {
      const { error } = await supabase.from('visits').insert([baseVisit])
      if (error) throw error
      console.log('  ✅ Funciona sin radius_m!')
      await supabase.from('visits').delete().eq('id', baseVisit.id)
    } catch (err: any) {
      console.log(`  ❌ Falla: ${err.message}`)
      
      // Intento 2: Con radius_m como null
      console.log('  🧪 Intento 2: Con radius_m null...')
      try {
        const visitWithRadius = { ...baseVisit, radius_m: null }
        const { error } = await supabase.from('visits').insert([visitWithRadius])
        if (error) throw error
        console.log('  ✅ Funciona con radius_m: null!')
        await supabase.from('visits').delete().eq('id', baseVisit.id)
        
        // Usar este formato para todos los visits
        const visits = Array.from({ length: 300 }).map(() => {
          const startedAt = faker.date.recent({ days: 7 })
          const finishedAt = faker.datatype.boolean({ probability: 0.8 })
            ? faker.date.between({ from: startedAt, to: new Date() })
            : null

          const customer = faker.helpers.arrayElement(customers)
          const checkinProb = faker.datatype.boolean({ probability: 0.95 })

          const lonFrom = Number(customer.location.match(/POINT\(([-\d.]+) ([-\d.]+)\)/)?.[1] ?? -99.14)
          const latFrom = Number(customer.location.match(/POINT\(([-\d.]+) ([-\d.]+)\)/)?.[2] ?? 19.43)

          const checkin = checkinProb ? rand.toEWKT(lonFrom, latFrom) : null
          const [lon2, lat2] = rand.coordNear([lonFrom, latFrom])
          const checkout = finishedAt ? rand.toEWKT(lon2, lat2) : null

          return {
            id: faker.string.uuid(),
            company_id: company.id,
            customer_id: customer.id,
            user_id: faker.helpers.arrayElement(sellerIds.length > 0 ? sellerIds : allUserIds),
            purpose: faker.helpers.arrayElement<VisitPurpose>(['VENTA','COBRO','ENTREGA','VISITA','AUDITORIA']),
            started_at: startedAt.toISOString(),
            finished_at: finishedAt?.toISOString() || null,
            checkin,
            checkout,
            notes: faker.lorem.sentence(),
            is_synced: true,
            radius_m: null  // CLAVE: Agregar esto
          }
        })
        
        await insert('visits', visits)
        
      } catch (err2: any) {
        console.log(`  ❌ También falla con radius_m: ${err2.message}`)
        
        // Intento 3: Con radius_m como número
        console.log('  🧪 Intento 3: Con radius_m como número...')
        try {
          const visitWithRadiusNum = { ...baseVisit, radius_m: 100 }
          const { error } = await supabase.from('visits').insert([visitWithRadiusNum])
          if (error) throw error
          console.log('  ✅ Funciona con radius_m: 100!')
          await supabase.from('visits').delete().eq('id', baseVisit.id)
          
          // Crear visits con radius_m numérico
          const visits = Array.from({ length: 300 }).map(() => {
            const startedAt = faker.date.recent({ days: 7 })
            const finishedAt = faker.datatype.boolean({ probability: 0.8 })
              ? faker.date.between({ from: startedAt, to: new Date() })
              : null

            const customer = faker.helpers.arrayElement(customers)
            const checkinProb = faker.datatype.boolean({ probability: 0.95 })

            const lonFrom = Number(customer.location.match(/POINT\(([-\d.]+) ([-\d.]+)\)/)?.[1] ?? -99.14)
            const latFrom = Number(customer.location.match(/POINT\(([-\d.]+) ([-\d.]+)\)/)?.[2] ?? 19.43)

            const checkin = checkinProb ? rand.toEWKT(lonFrom, latFrom) : null
            const [lon2, lat2] = rand.coordNear([lonFrom, latFrom])
            const checkout = finishedAt ? rand.toEWKT(lon2, lat2) : null

            return {
              id: faker.string.uuid(),
              company_id: company.id,
              customer_id: customer.id,
              user_id: faker.helpers.arrayElement(sellerIds.length > 0 ? sellerIds : allUserIds),
              purpose: faker.helpers.arrayElement<VisitPurpose>(['VENTA','COBRO','ENTREGA','VISITA','AUDITORIA']),
              started_at: startedAt.toISOString(),
              finished_at: finishedAt?.toISOString() || null,
              checkin,
              checkout,
              notes: faker.lorem.sentence(),
              is_synced: true,
              radius_m: faker.number.int({ min: 50, max: 500 })  // Número real
            }
          })
          
          await insert('visits', visits)
          
        } catch (err3: any) {
          console.log(`  ❌ Todos los intentos fallan: ${err3.message}`)
          console.log('  🤷 Omitiendo visits por ahora...')
        }
      }
    }

    console.log(`\n🎉 Seed completado:
  - 1 company
  - ${profiles.length} profiles
  - ${customers.length} customers  
  - ${products.length} products
  - ${orders.length} orders
  - visits: (resultado variable)`)
    
  } catch (error) {
    console.error('❌ Error fatal:', error)
    process.exit(1)
  }
}

await main()
export { main as seedDatabase }