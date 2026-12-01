# 💰 Administración de Finanzas Personales (PWA)

Aplicación web progresiva (PWA) e instalable diseñada para gestionar ingresos, egresos, categorías personalizadas y presupuestos mensuales desde cualquier dispositivo.

## ✨ Módulos Principales

- **Autenticación y Perfil:** Registro e inicio de sesión mediante JWT con persistencia de sesión y configuración de moneda/presupuesto base.
- **Dashboard Analítico:** Visualización del balance general (ingresos vs. gastos del mes), KPIs y gráficos comparativos por categoría.
- **Gestión de Transacciones (CRUD):** Registro, edición, listado y eliminación de ingresos y gastos con fecha, monto, descripción y categoría.
- **Filtros y Búsqueda Avanzada:** Filtrado por rango de fechas, tipo de movimiento, categoría y búsqueda por texto.
- **Categorías y Presupuestos:** Creación de categorías personalizadas con límites de gasto mensual y alertas visuales al superar el presupuesto.

## 🌿 Flujo de trabajo (GitFlow)

- `main`: Código estable listo para producción (protegida, solo recibe merges desde `release/*` o `hotfix/*`).
- `develop`: Rama principal de integración del equipo.
- `feature/<nombre>`: Ramas individuales para cada funcionalidad nueva (parten de `develop` y se integran mediante Pull Request).
