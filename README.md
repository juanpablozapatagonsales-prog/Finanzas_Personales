# 💰 Administración de Finanzas Personales (PWA)

Aplicación web progresiva (PWA) e instalable para gestionar ingresos, egresos, categorías y presupuestos mensuales desde cualquier dispositivo.

- 🌐 **Frontend (Vercel):** `https://TU-APP.vercel.app`
- 🔌 **API (Render):** `https://TU-API.onrender.com` · Swagger en `/api/docs`

## ✨ Módulos principales

- **Autenticación y Perfil:** registro e inicio de sesión con JWT, moneda y presupuesto base.
- **Dashboard Analítico:** balance del mes (ingresos vs. gastos), KPIs y desglose por categoría.
- **Transacciones (CRUD):** ingresos y gastos con fecha, monto, descripción y categoría.
- **Filtros y búsqueda:** por rango de fechas, tipo, categoría y texto.
- **Categorías y presupuestos:** límites mensuales con alertas visuales al superarlos.

## 🧱 Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Vite + Bulma + lucide-react |
| Backend | Node.js + Express (ESM) + JWT + Swagger (swagger-jsdoc / swagger-ui-express) |
| Base de datos | PostgreSQL (`pg`) |
| PWA | `manifest.json` + Service Worker (`public/sw.js`) |
| Despliegue | Render (API) + Vercel (web) |

```
db/            schema.sql, queries/ y der-notes.md (DER + decisiones)
backend/src/   config/ · middlewares/ · modules/<feature>/ · utils/
frontend/src/  features/<feature>/ · shared/
```

## 🚀 Puesta en marcha local

**Requisitos:** Node 20+ y PostgreSQL 14+.

### 1. Base de datos
```bash
createdb -U postgres finanzas_personales
psql -U postgres -d finanzas_personales -f db/schema/schema.sql
```
(o ejecuta `db/schema/schema.sql` desde pgAdmin). Diagrama y decisiones en [`db/schema/der-notes.md`](db/schema/der-notes.md).

### 2. Backend
```bash
cd backend
cp .env.example .env     # completa DB_PASSWORD y JWT_SECRET
npm install
npm run dev              # http://localhost:4000
```
- Salud: `GET /api/health` · Documentación: **http://localhost:4000/api/docs**

### 3. Frontend
```bash
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:4000
npm install
npm run dev              # http://localhost:5173
```
> Para ver el dashboard sin backend ni login: `VITE_USE_MOCK=true` en `frontend/.env`.

## 📊 Endpoint del dashboard

`GET /api/dashboard/summary?month=YYYY-MM` · requiere `Authorization: Bearer <token>`

Devuelve `balance` (ingresos, gastos, neto), `kpis` (tasa de ahorro, gasto diario promedio, nº de movimientos, uso del presupuesto base, categorías excedidas) y `categories` (gastos e ingresos con % del total y % del límite mensual). Las consultas usan `SUM` + `GROUP BY` (ver `db/queries/dashboard.sql`).

## 📲 PWA

- `frontend/public/manifest.json` + íconos 192/512/maskable.
- `frontend/public/sw.js`: precachea el *app shell* y cachea estáticos; la interfaz abre sin conexión. Las llamadas a la API **no** se cachean (datos privados).
- El SW se registra solo en producción. Para probarlo: `npm run build && npm run preview` → DevTools › Application › *Install*.

## ☁️ Despliegue

### Backend en Render (Web Service)
- **Root Directory:** `backend` · **Build:** `npm install` · **Start:** `npm start`
- **Base de datos:** crea un *PostgreSQL* en Render (New › PostgreSQL) y copia su *Internal/External Database URL*. Ejecuta `schema.sql` en esa BD: `psql "<EXTERNAL_URL>" -f db/schema/schema.sql`.
- **Variables:** `DATABASE_URL=<url de la BD>`, `DB_SSL=true`, `JWT_SECRET`, `CORS_ORIGIN=https://TU-APP.vercel.app`

### Frontend en Vercel
- **Root Directory:** `frontend` · **Framework:** Vite · **Build:** `npm run build` · **Output:** `dist`
- **Variable:** `VITE_API_URL=https://TU-API.onrender.com`

## 🌿 Flujo de trabajo (GitFlow)

- `main`: código estable listo para producción (solo recibe merges desde `release/*` o `hotfix/*`).
- `develop`: rama de integración del equipo.
- `feature/<nombre>`: ramas individuales; parten de `develop` y se integran con Pull Request.
