# 📦 Módulo de Control de Inventarios

## Descripción General

El módulo de Control de Inventarios es un sistema completo para la gestión de stock de productos en múltiples almacenes. Proporciona funcionalidades para el seguimiento de movimientos, transferencias entre almacenes, alertas automáticas y reportes detallados.

## 🏗️ Arquitectura del Sistema

### Base de Datos

El módulo utiliza las siguientes tablas principales:

- **`inventories`**: Stock actual por producto y almacén
- **`inventory_movements`**: Historial de movimientos de inventario
- **`inventory_transfers`**: Transferencias entre almacenes
- **`transfer_items`**: Items de cada transferencia
- **`inventory_alerts`**: Alertas automáticas de stock
- **`product_alert_config`**: Configuración de alertas por producto

### Funciones de Base de Datos

- `update_inventory_stock()`: Actualiza automáticamente el stock al crear movimientos
- `check_inventory_alerts()`: Verifica y crea alertas automáticas
- `reserve_stock()`: Reserva stock para pedidos
- `release_stock()`: Libera stock reservado
- `consume_stock()`: Consume stock (ventas)

### Vistas para Reportes

- `inventory_summary`: Resumen completo de inventario
- `inventory_movements_detail`: Detalles de movimientos
- `active_inventory_alerts`: Alertas activas

## 🚀 Funcionalidades Principales

### 1. Gestión de Inventario

- **Vista de Stock**: Muestra el stock actual, reservado y disponible por producto y almacén
- **Estados de Stock**: Normal, Stock Bajo, Sin Stock, Sobre Stock
- **Valoración**: Cálculo automático del valor total del inventario
- **Filtros Avanzados**: Por almacén, producto, estado de stock

### 2. Movimientos de Inventario

- **Tipos de Movimiento**:
  - Compra (PURCHASE)
  - Venta (SALE)
  - Ajuste Manual (ADJUSTMENT)
  - Transferencia Entrada/Salida (TRANSFER_IN/OUT)
  - Devolución (RETURN)
  - Dañado (DAMAGED)
  - Vencido (EXPIRED)
  - Pérdida (LOSS)
  - Stock Inicial (INITIAL)

- **Características**:
  - Registro automático de movimientos
  - Cálculo de costos promedio
  - Trazabilidad completa
  - Notas y referencias

### 3. Transferencias entre Almacenes

- **Estados de Transferencia**:
  - Pendiente (PENDING)
  - En Tránsito (IN_TRANSIT)
  - Completada (COMPLETED)
  - Cancelada (CANCELLED)

- **Funcionalidades**:
  - Creación de transferencias con múltiples productos
  - Seguimiento del estado en tiempo real
  - Registro de usuarios responsables
  - Notas y documentación

### 4. Sistema de Alertas

- **Tipos de Alerta**:
  - Stock Bajo (LOW_STOCK)
  - Sin Stock (OUT_OF_STOCK)
  - Sobre Stock (OVERSTOCK)
  - Próximo a Vencer (EXPIRING_SOON)

- **Configuración**:
  - Umbrales personalizables por producto
  - Activación/desactivación por tipo de alerta
  - Notificaciones automáticas

### 5. Reportes y Exportación

- **Reportes Disponibles**:
  - Valor de inventario por almacén
  - Movimientos de inventario
  - Alertas activas
  - Transferencias

- **Exportación**:
  - Formato CSV
  - Filtros personalizables
  - Fechas configurables

## 📱 Interfaces de Usuario

### Página Principal de Inventario (`/inventory/inventory`)

- Dashboard con estadísticas clave
- Tabla de inventario con filtros
- Alertas activas en tiempo real
- Acciones rápidas para movimientos

### Página de Movimientos (`/inventory/movements`)

- Historial completo de movimientos
- Filtros por tipo, fecha, almacén, producto
- Estadísticas de movimientos
- Exportación de datos

### Página de Transferencias (`/inventory/transfers`)

- Lista de transferencias con estados
- Creación de nuevas transferencias
- Seguimiento del proceso
- Detalles completos de cada transferencia

## 🔧 Configuración y Uso

### Instalación

1. Ejecutar el script SQL para crear las tablas:
```bash
# Ejecutar BD_supabase.sql en Supabase
```

2. Poblar datos de prueba:
```bash
npm run seed:inventory
# o
npm run seed:inventory -- --clean
```

### Configuración de Alertas

1. Ir a la configuración de productos
2. Establecer umbrales para cada tipo de alerta
3. Activar/desactivar alertas según necesidades

### Uso Diario

1. **Revisar Alertas**: Verificar alertas activas en el dashboard
2. **Registrar Movimientos**: Usar el formulario de movimientos para actualizar stock
3. **Gestionar Transferencias**: Crear y seguir transferencias entre almacenes
4. **Generar Reportes**: Exportar datos para análisis

## 🔒 Seguridad y Permisos

### Roles de Usuario

- **ADMIN**: Acceso completo a todas las funcionalidades
- **SUPERVISOR**: Acceso a inventario y reportes
- **VENDEDOR**: Acceso limitado a consultas

### Row Level Security (RLS)

Todas las tablas implementan RLS para asegurar que los usuarios solo vean datos de su compañía.

## 📊 Métricas y KPIs

### Indicadores Clave

- **Rotación de Inventario**: Frecuencia de movimientos
- **Stock Muerto**: Productos sin movimiento
- **Precisión de Inventario**: Diferencias entre físico y sistema
- **Tiempo de Reposición**: Desde alerta hasta reposición

### Alertas Automáticas

- Stock bajo en tiempo real
- Productos sin stock
- Sobre stock (inventario excesivo)
- Productos próximos a vencer

## 🔄 Integración con Otros Módulos

### Módulo de Ventas

- Reserva automática de stock al crear pedidos
- Consumo de stock al confirmar ventas
- Liberación de stock reservado al cancelar

### Módulo de Productos

- Configuración de alertas por producto
- Información de costos y precios
- Categorización y SKUs

### Módulo de Almacenes

- Gestión por ubicación
- Capacidad y restricciones
- Responsables por almacén

## 🚨 Solución de Problemas

### Problemas Comunes

1. **Stock Negativo**:
   - Verificar movimientos de entrada
   - Revisar configuraciones de alertas
   - Ajustar stock manualmente si es necesario

2. **Alertas No Generadas**:
   - Verificar configuración de alertas por producto
   - Comprobar umbrales configurados
   - Revisar triggers de base de datos

3. **Transferencias Bloqueadas**:
   - Verificar stock disponible en origen
   - Comprobar permisos de usuario
   - Revisar estado de la transferencia

### Logs y Auditoría

- Todos los movimientos quedan registrados
- Información de usuario y timestamp
- Referencias a documentos relacionados

## 🔮 Mejoras Futuras

### Funcionalidades Planificadas

- **Códigos de Barras**: Escaneo para movimientos rápidos
- **Inventario Físico**: Herramientas para conteo
- **Lotes y Series**: Seguimiento por lote
- **Ubicaciones**: Gestión de posiciones dentro del almacén
- **Móvil**: App para inventario en campo

### Optimizaciones

- **Caché**: Mejora de rendimiento para consultas frecuentes
- **Notificaciones**: Sistema de notificaciones push
- **API**: Endpoints para integración externa
- **Backup**: Respaldo automático de datos críticos

## 📞 Soporte

Para soporte técnico o consultas sobre el módulo de inventarios:

1. Revisar la documentación
2. Verificar logs de errores
3. Contactar al equipo de desarrollo
4. Crear ticket de soporte

---

**Versión**: 1.0.0  
**Última Actualización**: Diciembre 2024  
**Mantenido por**: Equipo de Desarrollo Arsenal
