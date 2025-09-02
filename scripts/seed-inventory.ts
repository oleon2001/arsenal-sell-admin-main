// scripts/seed-inventory.ts
import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { faker } from '@faker-js/faker'

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

if (!SUPABASE_URL) throw new Error('Falta SUPABASE_URL en el .env')
if (!SUPABASE_SERVICE_KEY) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en el .env')

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

type UUID = string
type InventoryMovementType = 'PURCHASE' | 'SALE' | 'ADJUSTMENT' | 'TRANSFER_IN' | 'TRANSFER_OUT' | 'RETURN' | 'DAMAGED' | 'EXPIRED' | 'LOSS' | 'INITIAL'

interface InventorySeed {
  warehouse_id: UUID
  product_id: UUID
  current_stock: number
  min_stock: number
  max_stock: number
  unit_cost: number
}

interface MovementSeed {
  warehouse_id: UUID
  product_id: UUID
  movement_type: InventoryMovementType
  quantity: number
  unit_cost: number
  notes: string
}

async function getCompanyId(): Promise<UUID> {
  const { data, error } = await supabase
    .from('companies')
    .select('id')
    .limit(1)
    .single()

  if (error) throw new Error('No se encontró ninguna compañía')
  return data.id
}

async function getWarehouses(companyId: UUID): Promise<UUID[]> {
  const { data, error } = await supabase
    .from('warehouses')
    .select('id')
    .eq('company_id', companyId)

  if (error) throw new Error('Error al obtener almacenes')
  return data.map(w => w.id)
}

async function getProducts(companyId: UUID): Promise<UUID[]> {
  const { data, error } = await supabase
    .from('products')
    .select('id')
    .eq('company_id', companyId)
    .eq('active', true)

  if (error) throw new Error('Error al obtener productos')
  return data.map(p => p.id)
}

async function getUsers(companyId: UUID): Promise<UUID[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('company_id', companyId)
    .eq('is_active', true)

  if (error) throw new Error('Error al obtener usuarios')
  return data.map(u => u.id)
}

async function clearInventoryData() {
  console.log('🧹 Limpiando datos de inventario...')
  const tables = [
    'inventory_alerts',
    'product_alert_config',
    'transfer_items',
    'inventory_transfers',
    'inventory_movements',
    'inventories'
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

async function createInitialInventory(
  companyId: UUID,
  warehouseIds: UUID[],
  productIds: UUID[]
): Promise<InventorySeed[]> {
  console.log('📦 Creando inventario inicial...')
  
  const inventories: InventorySeed[] = []
  
  for (const warehouseId of warehouseIds) {
    for (const productId of productIds) {
      // Solo crear inventario para algunos productos en cada almacén
      if (faker.datatype.boolean({ probability: 0.7 })) {
        const currentStock = faker.number.int({ min: 0, max: 500 })
        const minStock = faker.number.int({ min: 5, max: 50 })
        const maxStock = faker.number.int({ min: 100, max: 1000 })
        const unitCost = faker.number.float({ min: 10, max: 500, fractionDigits: 2 })
        
        inventories.push({
          warehouse_id: warehouseId,
          product_id: productId,
          current_stock: currentStock,
          min_stock: minStock,
          max_stock: maxStock,
          unit_cost: unitCost,
        })
      }
    }
  }
  
  return inventories
}

async function createInventoryMovements(
  companyId: UUID,
  warehouseIds: UUID[],
  productIds: UUID[],
  userIds: UUID[]
): Promise<MovementSeed[]> {
  console.log('🔄 Creando movimientos de inventario...')
  
  const movements: MovementSeed[] = []
  const movementTypes: InventoryMovementType[] = [
    'PURCHASE', 'SALE', 'ADJUSTMENT', 'TRANSFER_IN', 'TRANSFER_OUT', 'RETURN', 'DAMAGED', 'EXPIRED', 'LOSS', 'INITIAL'
  ]
  
  // Crear movimientos para los últimos 30 días
  for (let i = 0; i < 200; i++) {
    const warehouseId = faker.helpers.arrayElement(warehouseIds)
    const productId = faker.helpers.arrayElement(productIds)
    const movementType = faker.helpers.arrayElement(movementTypes)
    const quantity = faker.number.int({ min: 1, max: 100 })
    const unitCost = faker.number.float({ min: 10, max: 500, fractionDigits: 2 })
    
    const notes = faker.helpers.arrayElement([
      'Compra regular',
      'Venta al cliente',
      'Ajuste de inventario',
      'Transferencia entre almacenes',
      'Devolución del cliente',
      'Producto dañado',
      'Producto vencido',
      'Pérdida por robo',
      'Stock inicial',
      'Ajuste por conteo físico'
    ])
    
    movements.push({
      warehouse_id: warehouseId,
      product_id: productId,
      movement_type: movementType,
      quantity: quantity,
      unit_cost: unitCost,
      notes: notes,
    })
  }
  
  return movements
}

async function createInventoryAlerts(
  companyId: UUID,
  warehouseIds: UUID[],
  productIds: UUID[]
): Promise<any[]> {
  console.log('🚨 Creando alertas de inventario...')
  
  const alerts: any[] = []
  const alertTypes = ['LOW_STOCK', 'OUT_OF_STOCK', 'OVERSTOCK']
  
  // Crear algunas alertas activas
  for (let i = 0; i < 15; i++) {
    const warehouseId = faker.helpers.arrayElement(warehouseIds)
    const productId = faker.helpers.arrayElement(productIds)
    const alertType = faker.helpers.arrayElement(alertTypes)
    
    let threshold = 0
    let currentValue = 0
    
    switch (alertType) {
      case 'LOW_STOCK':
        threshold = faker.number.int({ min: 10, max: 50 })
        currentValue = faker.number.int({ min: 1, max: threshold })
        break
      case 'OUT_OF_STOCK':
        threshold = 0
        currentValue = 0
        break
      case 'OVERSTOCK':
        threshold = faker.number.int({ min: 500, max: 1000 })
        currentValue = faker.number.int({ min: threshold, max: threshold + 200 })
        break
    }
    
    alerts.push({
      company_id: companyId,
      warehouse_id: warehouseId,
      product_id: productId,
      alert_type: alertType,
      threshold: threshold,
      current_value: currentValue,
      is_active: true,
    })
  }
  
  return alerts
}

async function createProductAlertConfig(
  companyId: UUID,
  productIds: UUID[]
): Promise<any[]> {
  console.log('⚙️  Creando configuración de alertas...')
  
  const configs: any[] = []
  
  for (const productId of productIds) {
    // Solo configurar alertas para algunos productos
    if (faker.datatype.boolean({ probability: 0.6 })) {
      configs.push({
        company_id: companyId,
        product_id: productId,
        low_stock_threshold: faker.number.int({ min: 5, max: 30 }),
        out_of_stock_threshold: 0,
        overstock_threshold: faker.number.int({ min: 200, max: 500 }),
        expiring_days_threshold: faker.number.int({ min: 15, max: 60 }),
        enable_low_stock_alert: faker.datatype.boolean({ probability: 0.8 }),
        enable_out_of_stock_alert: faker.datatype.boolean({ probability: 0.9 }),
        enable_overstock_alert: faker.datatype.boolean({ probability: 0.3 }),
        enable_expiring_alert: faker.datatype.boolean({ probability: 0.7 }),
      })
    }
  }
  
  return configs
}

async function main() {
  console.log('🌱 Iniciando seed de inventario...')
  const args = process.argv.slice(2)
  const doClean = args.includes('--clean')

  try {
    if (doClean) {
      await clearInventoryData()
      console.log('✅ Limpieza completa\n')
    }
    
    console.log('📊 Generando datos de inventario...')

    // Obtener datos necesarios
    const companyId = await getCompanyId()
    const warehouseIds = await getWarehouses(companyId)
    const productIds = await getProducts(companyId)
    const userIds = await getUsers(companyId)

    if (warehouseIds.length === 0) {
      throw new Error('No hay almacenes disponibles')
    }
    if (productIds.length === 0) {
      throw new Error('No hay productos disponibles')
    }
    if (userIds.length === 0) {
      throw new Error('No hay usuarios disponibles')
    }

    console.log(`  - Compañía: ${companyId}`)
    console.log(`  - Almacenes: ${warehouseIds.length}`)
    console.log(`  - Productos: ${productIds.length}`)
    console.log(`  - Usuarios: ${userIds.length}`)

    // Crear datos
    const inventories = await createInitialInventory(companyId, warehouseIds, productIds)
    const movements = await createInventoryMovements(companyId, warehouseIds, productIds, userIds)
    const alerts = await createInventoryAlerts(companyId, warehouseIds, productIds)
    const alertConfigs = await createProductAlertConfig(companyId, productIds)

    console.log('💾 Insertando datos...')

    // Helper de inserción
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

    // Insertar datos
    await insert('inventories', inventories)
    await insert('inventory_movements', movements)
    await insert('inventory_alerts', alerts)
    await insert('product_alert_config', alertConfigs)

    console.log(`\n🎉 Seed de inventario completado:
  - ${inventories.length} registros de inventario
  - ${movements.length} movimientos de inventario
  - ${alerts.length} alertas de inventario
  - ${alertConfigs.length} configuraciones de alertas`)
    
  } catch (error) {
    console.error('❌ Error fatal:', error)
    process.exit(1)
  }
}

await main()
export { main as seedInventory }
