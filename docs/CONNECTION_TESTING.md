# 🔍 Cómo Probar la Conexión de la App Web a Supabase

## 📋 Prerrequisitos

1. **Variables de entorno configuradas** en `.env.local`:
   ```bash
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_clave_anonima_aqui
   ```

2. **Base de datos configurada** con el script SQL de `BD_supabase.sql`

## 🚀 Métodos de Prueba

### **Método 1: Script de Línea de Comandos (Recomendado)**

```bash
# Ejecutar prueba de conexión
npm run test:connection
```

**Resultado esperado:**
```
🔍 Probando conexión con Supabase...
URL: https://tu-proyecto.supabase.co
Anon Key: ✅ Configurada

📡 Probando conexión...
✅ Conexión exitosa!

🔐 Probando autenticación...
⚠️ No hay sesión activa (normal para pruebas)

📊 Probando consulta de datos...
✅ Companies encontradas: 1
📋 Primera compañía: Empresa de Prueba Arsenal

🔒 Probando RLS...
⚠️ RLS activo (requiere autenticación): new row violates row-level security policy

🎉 Pruebas completadas!
```

### **Método 2: Interfaz Web (Navegador)**

1. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

2. **Navegar a la página de debug:**
   ```
   http://localhost:5173/debug
   ```

3. **Verificar los resultados:**
   - ✅ Configuración: Variables de entorno
   - ✅ Conexión: Conexión a Supabase
   - ✅ Autenticación: Sistema de auth
   - ✅ Datos: Consulta de datos

### **Método 3: Consola del Navegador**

1. Abrir las **Herramientas de desarrollador** (F12)
2. Ir a la pestaña **Console**
3. Ejecutar:
   ```javascript
   // Probar conexión básica
   const { data, error } = await supabase
     .from('companies')
     .select('*')
     .limit(1)
   
   console.log('Datos:', data)
   console.log('Error:', error)
   ```

## 🔧 Solución de Problemas

### **Error: "Faltan variables de entorno"**
```bash
# Crear archivo .env.local en la raíz del proyecto
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anonima_aqui
```

### **Error: "new row violates row-level security policy"**
- **Normal**: RLS está activo y funcionando
- **Para testing**: Usar Service Role Key en scripts

### **Error: "Failed to fetch"**
- Verificar URL de Supabase
- Verificar conexión a internet
- Verificar configuración de CORS

### **Error: "Invalid API key"**
- Verificar que la clave anónima sea correcta
- Copiar desde el dashboard de Supabase

## 📊 Verificación Completa

### **1. Poblar Datos de Prueba**
```bash
npm run seed:minimal
```

### **2. Probar Conexión**
```bash
npm run test:connection
```

### **3. Verificar en la Web**
```
http://localhost:5173/debug
```

### **4. Probar Autenticación**
```bash
# Credenciales de prueba
Email: admin@arsenal.com
Password: admin123
```

## ✅ Indicadores de Éxito

- ✅ **Script de conexión**: Sin errores
- ✅ **Página web**: Datos cargados correctamente
- ✅ **Autenticación**: Login exitoso
- ✅ **Datos**: Tablas pobladas con información
- ✅ **RLS**: Políticas de seguridad activas

## 🚨 Problemas Comunes

| **Problema** | **Solución** |
|--------------|--------------|
| Variables no encontradas | Crear `.env.local` |
| Error de conexión | Verificar URL y clave |
| RLS bloqueando | Usar Service Role Key |
| Datos vacíos | Ejecutar `npm run seed:minimal` |
| CORS error | Verificar configuración de Supabase |
