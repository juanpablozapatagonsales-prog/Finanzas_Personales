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

| Capa          | Tecnología                                                                              |
| ------------- | --------------------------------------------------------------------------------------- |
| Frontend      | React 19 + Vite + Bulma + lucide-react                                                  |
| Backend       | Node.js + Express (ESM) + JWT + bcryptjs + Swagger (swagger-jsdoc / swagger-ui-express) |
| Base de datos | PostgreSQL en Neon (`pg`)                                                               |
| PWA           | `manifest.json` + Service Worker (`public/sw.js`)                                       |
| Despliegue    | Render (API) + Vercel (web)                                                             |

```
db/            schema/ (schema.sql, der-notes.md), queries/ y seed/
backend/src/   config/ · middlewares/ · modules/<feature>/ · utils/
frontend/src/  app/ · features/<feature>/ · shared/
```

## 🚀 Puesta en marcha local

**Requisitos:** Node 20+, acceso al proyecto de Neon y Git.

### 1. Base de datos (Neon)

Cada integrante trabaja en **su propia rama de Neon**, para no dañar los datos de los demás.

1. Entra a [console.neon.tech](https://console.neon.tech) → proyecto → **Branches** → **Create branch**.
2. Nómbrala `dev-tunombre` y deja **main** como _Parent branch_.
3. Abre **SQL Editor** (verifica arriba que estés en TU rama) y ejecuta en orden:
   1. todo `db/schema/schema.sql`
   2. todo `db/seed/01_users_seed.sql` (crea el usuario semilla `id = 1`)
4. Botón **Connect** → elige tu rama → copia la cadena de conexión (con _Show password_).

> ⚠️ La cadena de conexión es una clave: solo va en `.env`, nunca en GitHub ni en el chat del grupo.

_(Opción alternativa: PostgreSQL local con `createdb -U postgres finanzas_personales` y `psql -U postgres -d finanzas_personales -f db/schema/schema.sql`.)_

### 2. Backend

```bash
cd backend
cp .env.example .env
```

Abre `backend/.env` y completa:

```
PORT=4000
DATABASE_URL=<tu cadena de conexión de Neon>
JWT_SECRET=<cualquier texto largo>
CORS_ORIGIN=http://localhost:5173
```

```bash
npm install
npm run dev              # http://localhost:4000
```

- Debe aparecer `✅ Conexión exitosa a PostgreSQL`.
- Salud: `GET /api/health` · Documentación: **http://localhost:4000/api/docs**

### 3. Frontend

En otra terminal:

```bash
cd frontend
cp .env.example .env
```

Verifica que `frontend/.env` tenga:

```
VITE_API_URL=http://localhost:4000
VITE_USE_MOCK=false
```

```bash
npm install
npm run dev              # http://localhost:5173
```

> Para ver el dashboard sin backend ni login: `VITE_USE_MOCK=true` en `frontend/.env` (y reinicia `npm run dev`).

## 🔐 Autenticación (módulo `auth`)

| Método | Ruta                 | Descripción                                  | Requiere token |
| ------ | -------------------- | -------------------------------------------- | :------------: |
| POST   | `/api/auth/register` | Crea una cuenta (contraseña con bcrypt)      |       No       |
| POST   | `/api/auth/login`    | Devuelve `{ token, user }`                   |       No       |
| GET    | `/api/auth/profile`  | Ver mi perfil                                |       Sí       |
| PUT    | `/api/auth/profile`  | Actualizar nombre, moneda y presupuesto base |       Sí       |

- La contraseña debe tener **mínimo 8 caracteres**.
- Las rutas privadas usan el middleware `authJwt` y esperan `Authorization: Bearer <token>`.
- El token se guarda en el navegador (`localStorage`, clave `token`) y la sesión sobrevive a recargar la página.
- **Para los demás módulos:** protejan sus rutas con `authJwt` y lean el usuario desde `req.user.id`.

### Pantallas del frontend

| Ruta          | Pantalla          | Acceso          |
| ------------- | ----------------- | --------------- |
| `#/`          | Landing           | Público         |
| `#/registro`  | Crear cuenta      | Solo sin sesión |
| `#/login`     | Iniciar sesión    | Solo sin sesión |
| `#/dashboard` | Dashboard         | Requiere sesión |
| `#/perfil`    | Ajustes de perfil | Requiere sesión |

### Cómo probar el módulo de auth

**Desde la web:**

1. Abre `http://localhost:5173/#/registro` y crea una cuenta. Debe llevarte al dashboard.
2. Recarga con F5: la sesión debe mantenerse.
3. Entra a `#/perfil`, cambia moneda o presupuesto base y guarda.
4. Presiona **Salir** e intenta abrir `#/dashboard`: debe mandarte a `#/login`.

**Desde Swagger (`/api/docs`):**

1. `POST /api/auth/register` → _Try it out_ → **Execute** (código **201**).
2. `POST /api/auth/login` → copia el valor de `token` (sin comillas).
3. Botón **Authorize** (arriba a la derecha) → pega solo el token → **Authorize** → **Close** (no uses _Logout_).
4. Prueba `GET /api/auth/profile` (código **200**).

### Usuario semilla

`db/seed/01_users_seed.sql` crea un usuario con `id = 1` para que todos puedan probar sus módulos (categorías, transacciones) sin registrarse antes. Si ya tenían su rama de Neon creada, ejecuten ese archivo en ella.

## 📊 Endpoint del dashboard

`GET /api/dashboard/summary?month=YYYY-MM` · requiere `Authorization: Bearer <token>`

Devuelve `balance` (ingresos, gastos, neto), `kpis` (tasa de ahorro, gasto diario promedio, nº de movimientos, uso del presupuesto base, categorías excedidas) y `categories` (gastos e ingresos con % del total y % del límite mensual). Las consultas usan `SUM` + `GROUP BY` (ver `db/queries/dashboard.sql`).

## 📲 PWA

- `frontend/public/manifest.json` + íconos 192/512/maskable.
- `frontend/public/sw.js`: precachea el _app shell_ y cachea estáticos; la interfaz abre sin conexión. Las llamadas a la API **no** se cachean (datos privados).
- El SW se registra solo en producción. Para probarlo: `npm run build && npm run preview` → DevTools › Application › _Install_.

## ☁️ Despliegue

### Backend en Render (Web Service)

- **Root Directory:** `backend` · **Build:** `npm install` · **Start:** `npm start`
- **Base de datos:** Neon (rama main). Ejecuta `schema.sql` y el seed en main desde el SQL Editor.
- **Variables:** `DATABASE_URL=<cadena de Neon>`, `JWT_SECRET`, `CORS_ORIGIN=https://TU-APP.vercel.app`

### Frontend en Vercel

- **Root Directory:** `frontend` · **Framework:** Vite · **Build:** `npm run build` · **Output:** `dist`
- **Variable:** `VITE_API_URL=https://TU-API.onrender.com`

## 🌿 Flujo de trabajo (GitFlow)

- `main`: código estable listo para producción (solo recibe merges desde `release/*` o `hotfix/*`).
- `develop`: rama de integración del equipo.
- `feature/<nombre>`: ramas individuales; parten de `develop` y se integran con Pull Request.

### Para traer los cambios de otro integrante

```bash
git checkout develop
git pull origin develop
git checkout feature/<tu-rama>
git merge develop
```

Si Git avisa de cambios locales sin guardar, haz primero `git add .` y `git commit`. Después de actualizar, corre `npm install` en `backend` y `frontend` por si hay dependencias nuevas.

### Reglas de la base de datos

- Todo cambio a la base se escribe en un archivo `.sql` dentro de `db/` y se sube a Git. Si solo se hizo en la web de Neon, los demás no se enteran.
- Cada integrante edita solo sus tablas.
- Nadie modifica la rama **main** de Neon, solo el líder.
- `.env` nunca se sube a GitHub.
