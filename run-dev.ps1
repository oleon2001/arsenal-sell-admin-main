# Script para ejecutar el servidor de desarrollo en Windows
# Guardar como run-dev.ps1

Write-Host "🚀 Iniciando servidor de desarrollo..." -ForegroundColor Green

# Navegar al directorio del proyecto
Set-Location "C:\Users\oswaldo\Downloads\arsenal-sell-admin-main"

# Ejecutar npm run dev
npm run dev

Write-Host "✅ Servidor iniciado en http://localhost:5173" -ForegroundColor Green
