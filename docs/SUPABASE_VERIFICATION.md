# 🔍 Verificación de Conexión con Supabase

Este documento te guía para verificar que la aplicación web esté recibiendo datos correctamente de Supabase.

## 📋 Prerrequisitos

1. **Configurar variables de entorno**:
   ```bash
   # Crear archivo .env.local en la raíz del proyecto
   VITE_SUPABASE_URL=tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY=tu_clave_anonima
   ```

2. **Ejecutar el script SQL**:
   ```bash
   # Copiar y ejecutar el contenido de BD_supabase.sql en tu proyecto Supabase
   ```

3. **Instalar dependencias**:
   ```bash
   npm install
   ```

## 🚀 Pasos para Verificar

### 1. Poblar Datos de Prueba

```bash
# Crear datos de prueba en Supabase
npm run seed:test
```

Esto creará:
- 1 compañía
- 3 almacenes
- 3 usuarios (admin, supervisor, vendedor)
- 20 clientes
- 15 productos
- Inventario inicial

### 2. Iniciar la Aplicación

```bash
npm run dev
```

### 3. Acceder a la Página de Diagnóstico

Navega a: `http://localhost:5173/debug`

## 📊 Qué Verificar en la Página de Diagnóstico

### ✅ Estado de Conexión
- **Supabase**: Debe mostrar "Conectado" (verde)
- **Autenticación**: Debe mostrar "Conectado" si hay sesión activa
- **Base de Datos**: Debe mostrar "Conectado" (verde)
- **Tiempo Real**: Debe mostrar "Conectado" (verde)

### 👤 Información del Usuario
- Verifica que se muestre la información del usuario conectado
- Confirma que el rol y compañía sean correctos

### 📈 Datos de Prueba
- **Usuarios**: Debe mostrar los 3 usuarios creados
- **Clientes**: Debe mostrar hasta 5 clientes
- **Inventario**: Debe mostrar productos con stock
- **KPIs**: Debe mostrar métricas básicas

### 🔍 Monitoreo de Consultas
1. Haz clic en "Iniciar" para activar el monitoreo
2. Navega por diferentes páginas de la aplicación
3. Observa las consultas que se registran en tiempo real
4. Verifica que las consultas sean exitosas (verde)

## 🛠️ Herramientas de Verificación

### 1. Componente de Diagnóstico
- `src/components/ui/SupabaseDebugger.tsx`
- Muestra estado de conexión y datos en tiempo real

### 2. Hook de Monitoreo
- `src/hooks/useSupabaseMonitor.ts`
- Intercepta todas las consultas de Supabase

### 3. Script de Datos de Prueba
- `scripts/seed-test-data.ts`
- Crea datos realistas para testing

## 🔧 Verificación Manual

### 1. Verificar Variables de Entorno
```javascript
// En la consola del navegador
console.log('URL:', import.meta.env.VITE_SUPABASE_URL)
console.log('Key:', import.meta.env.VITE_SUPABASE_ANON_KEY?.substring(0, 20))
```

### 2. Verificar Conexión Directa
```javascript
// En la consola del navegador
import { supabase } from '@/lib/supabase'

// Probar consulta básica
const { data, error } = await supabase.from('profiles').select('*').limit(1)
console.log('Datos:', data)
console.log('Error:', error)
```

### 3. Verificar Autenticación
```javascript
// Verificar sesión actual
const { data: { session } } = await supabase.auth.getSession()
console.log('Sesión:', session)

// Verificar usuario
const { data: { user } } = await supabase.auth.getUser()
console.log('Usuario:', user)
```

## 🚨 Problemas Comunes

### Error: "Missing required environment variables"
- **Solución**: Verificar que el archivo `.env.local` existe y tiene las variables correctas

### Error: "Invalid API key"
- **Solución**: Verificar que la clave anónima sea correcta en Supabase

### Error: "JWT expired"
- **Solución**: Cerrar sesión y volver a iniciar

### Error: "Row Level Security policy"
- **Solución**: Verificar que las políticas RLS estén configuradas correctamente

### No se muestran datos
- **Solución**: Ejecutar `npm run seed:test` para crear datos de prueba

## 📱 Verificación en Diferentes Páginas

### Dashboard (`/dashboard`)
- Verificar que se carguen KPIs
- Confirmar que las gráficas muestren datos

### Clientes (`/customers`)
- Verificar lista de clientes
- Probar búsqueda y filtros

### Inventario (`/inventory/inventory`)
- Verificar stock de productos
- Confirmar alertas de inventario

### Usuarios (`/settings/users`)
- Verificar lista de usuarios
- Probar creación de usuarios

## 🔄 Verificación de Tiempo Real

### 1. Abrir dos pestañas
- Una con la página de debug
- Otra con cualquier página de la aplicación

### 2. Realizar acciones
- Crear un nuevo cliente
- Actualizar inventario
- Cambiar estado de pedidos

### 3. Observar logs
- Verificar que aparezcan nuevas consultas
- Confirmar que los datos se actualicen en tiempo real

## 📈 Métricas de Rendimiento

### Tiempo de Respuesta
- Consultas simples: < 100ms
- Consultas complejas: < 500ms
- Funciones RPC: < 1000ms

### Tasa de Éxito
- Debe ser > 95%
- Errores ocasionales son normales

### Uso de Ancho de Banda
- Monitorear en las herramientas de desarrollador
- Verificar que no haya consultas innecesarias

## 🎯 Criterios de Éxito

✅ **Conexión establecida** con Supabase  
✅ **Autenticación funcionando** correctamente  
✅ **Datos cargándose** en todas las páginas  
✅ **Consultas exitosas** > 95%  
✅ **Tiempo real funcionando** para actualizaciones  
✅ **RLS aplicándose** correctamente  
✅ **Errores manejados** apropiadamente  

## 📞 Soporte

Si encuentras problemas:

1. Revisar la consola del navegador para errores
2. Verificar las herramientas de desarrollador (Network tab)
3. Consultar los logs de Supabase en el dashboard
4. Revisar las políticas RLS en la base de datos

---

**Nota**: Esta página de diagnóstico es solo para desarrollo/testing. No debe estar disponible en producción.
