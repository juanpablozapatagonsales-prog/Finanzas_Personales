# Finanzas Personales

Aplicación web para registrar ingresos y egresos, organizados por categorías.
Permite administrar presupuestos mensuales y consultar resúmenes de balance y gasto.
Incluye autenticación de usuarios y configuración básica del perfil.

## URL

- backend: https://finanzas-personales-utky.onrender.com/api/docs
- frontend: https://finanzaspersonales-six-rouge.vercel.app

## Funcionalidades

- Registro e inicio de sesión; consulta y edición del perfil.
- Creación, edición, consulta y eliminación de categorías.
- Registro y consulta filtrada de ingresos y gastos.
- Administración de presupuestos mensuales por categoría.
- Dashboard con balance, indicadores y desglose por categoría.

## Tecnologías

- **Backend:** Node.js (`>=18`, requisito declarado en `backend/package.json`); Express `^4.21.0`, `pg` `^8.13.0`, `jsonwebtoken` `^9.0.2`, `bcryptjs` `^2.4.3`, `cors` `^2.8.5`, `dotenv` `^16.4.5`, `swagger-jsdoc` `^6.3.0` y `swagger-ui-express` `^5.0.1`.
- **Frontend:** React y React DOM `^19.3.1`, Vite `^8.4.0`, `@vitejs/plugin-react` `^6.3.0`, Bulma `^1.0.4`, `lucide-react` `^1.85.0` y ESLint `^10.15.0`.
- **Base de datos:** PostgreSQL mediante `pg` `^8.13.0`; Neon es el proveedor previsto para producción. El repositorio no fija una versión del servidor PostgreSQL.

## Arquitectura

El backend y el frontend se organizan por módulos funcionales (vertical slices): cada módulo agrupa las piezas que implementan una funcionalidad.

```text
.
├── backend/
│   ├── src/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── db/
│   ├── schema/
│   ├── seed/
│   └── queries/
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   ├── vercel.json
│   └── .env.example
└── README.md
```

- `backend/src/modules/` contiene auth, categorías, transacciones, presupuestos y dashboard, con sus rutas y lógica asociada.
- `backend/src/config/` configura PostgreSQL y Swagger; `middlewares/` contiene autenticación JWT, validación y manejo de errores; `utils/` reúne utilidades del backend.
- `frontend/src/features/` agrupa las pantallas y servicios por funcionalidad; `app/` inicializa la aplicación y `shared/` contiene componentes, hooks, servicios, tema y utilidades compartidos.
- `db/schema/` contiene el esquema y los índices; `db/seed/` contiene datos de desarrollo; `db/queries/` guarda consultas SQL utilizadas como referencia para las consultas analíticas.

## Requisitos previos

- Node.js `20.19+` o `22.12+` para ejecutar backend y frontend con la versión de Vite declarada. El backend por sí solo declara Node.js `>=18`.
- Una base de datos PostgreSQL accesible mediante una URL de conexión. Neon es el proveedor utilizado para despliegue.
- Git y npm.

## Instalación y ejecución local

1. Clona el repositorio:

   ```bash
   git clone https://github.com/juanpablozapatagonsales-prog/Finanzas_Personales.git
   cd Finanzas_Personales
   ```

2. Crea una base de datos PostgreSQL y ejecuta los archivos SQL en el orden indicado en [Base de datos](#base-de-datos).

3. En una terminal, configura y ejecuta el backend:

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

   En PowerShell, el comando para copiar el archivo también puede escribirse como `Copy-Item .env.example .env`. Completa el archivo `.env` con las variables de backend de la sección [Variables de entorno](#variables-de-entorno).

4. En otra terminal, configura y ejecuta el frontend:

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

   En PowerShell, usa `Copy-Item .env.example .env`. Completa `.env` con las variables de frontend de la sección [Variables de entorno](#variables-de-entorno).

## Variables de entorno

| Nombre          | Para qué sirve                                                               | Dónde se usa                            |
| --------------- | ---------------------------------------------------------------------------- | --------------------------------------- |
| `DATABASE_URL`  | URL de conexión a PostgreSQL.                                                | Backend                                 |
| `JWT_SECRET`    | Firma y verificación de tokens de sesión.                                    | Backend                                 |
| `FRONTEND_URL`  | Orígenes del frontend permitidos por CORS; admite varios separados por coma. | Backend                                 |
| `PORT`          | Puerto de escucha del servidor.                                              | Backend; Render lo asigna en producción |
| `VITE_API_URL`  | URL base del backend consumido por el frontend.                              | Frontend                                |
| `VITE_USE_MOCK` | Controla si el dashboard usa datos de ejemplo en vez de llamar a la API.     | Frontend                                |

## Base de datos

En Neon, abre el SQL Editor de la base elegida y ejecuta estos archivos en este orden:

1. `db/schema/schema.sql`: crea usuarios, categorías y transacciones.
2. `db/schema/budgets.sql`: crea la tabla e índices de presupuestos.
3. `db/schema/transactions-filters-indexes.sql`: agrega el índice para filtrar transacciones.

`db/seed/01_users_seed.sql` es solo para desarrollo. El valor de `password_hash` del archivo es un marcador de posición; reemplázalo por un hash válido antes de intentar autenticar ese usuario. No ejecutes el seed en producción.

## Scripts disponibles

**Backend** — ejecutar desde `backend/`:

- `npm run dev`: inicia el servidor con `node --watch`.
- `npm start`: inicia el servidor con Node.js.
- `npm test`: no ejecuta pruebas; el script actual termina con “no test specified”.

**Frontend** — ejecutar desde `frontend/`:

- `npm run dev`: inicia Vite en modo desarrollo.
- `npm run build`: genera la compilación de producción en `dist/`.
- `npm run lint`: ejecuta ESLint.
- `npm run preview`: sirve localmente la compilación generada.

## API

Las rutas de módulos se montan bajo `/api`. Todas las rutas de categorías, transacciones, presupuestos y dashboard requieren un token JWT. Las rutas de registro e inicio de sesión son públicas.

| Método | Ruta                     | Descripción                                              | Token JWT |
| ------ | ------------------------ | -------------------------------------------------------- | --------- |
| GET    | `/health`                | Comprueba que el proceso responde.                       | No        |
| GET    | `/api/health`            | Devuelve el estado de la API.                            | No        |
| POST   | `/api/auth/register`     | Registra un usuario.                                     | No        |
| POST   | `/api/auth/login`        | Inicia sesión y devuelve el token y el usuario.          | No        |
| GET    | `/api/auth/profile`      | Consulta el perfil del usuario autenticado.              | Sí        |
| PUT    | `/api/auth/profile`      | Actualiza nombre, moneda o presupuesto base.             | Sí        |
| GET    | `/api/categories`        | Lista las categorías del usuario.                        | Sí        |
| POST   | `/api/categories`        | Crea una categoría.                                      | Sí        |
| PUT    | `/api/categories/:id`    | Actualiza una categoría.                                 | Sí        |
| DELETE | `/api/categories/:id`    | Elimina una categoría si no tiene movimientos asociados. | Sí        |
| GET    | `/api/transactions`      | Lista movimientos con filtros y paginación.              | Sí        |
| POST   | `/api/transactions`      | Registra un ingreso o gasto.                             | Sí        |
| PUT    | `/api/transactions/:id`  | Actualiza un movimiento.                                 | Sí        |
| DELETE | `/api/transactions/:id`  | Da de baja lógicamente un movimiento.                    | Sí        |
| GET    | `/api/budgets`           | Consulta presupuestos; permite filtrar por mes.          | Sí        |
| POST   | `/api/budgets`           | Crea un presupuesto mensual.                             | Sí        |
| PUT    | `/api/budgets/:id`       | Actualiza el monto de un presupuesto.                    | Sí        |
| DELETE | `/api/budgets/:id`       | Elimina un presupuesto.                                  | Sí        |
| GET    | `/api/dashboard/summary` | Devuelve el resumen del mes solicitado o del mes actual. | Sí        |

Las rutas protegidas esperan `Authorization: Bearer <token>`. Swagger está disponible localmente en `http://localhost:4000/api/docs`.

## Despliegue

Orden recomendado: prepara Neon y aplica los esquemas de [Base de datos](#base-de-datos), despliega el backend y después configura y despliega el frontend.

**Render — backend**

- Root Directory: `backend`.
- Build Command: `npm install`.
- Start Command: `npm start`.
- Configura las variables de backend de [Variables de entorno](#variables-de-entorno). Render asigna `PORT`.
- Health Check Path: `/health`.

**Vercel — frontend**

- Root Directory: `frontend`.
- Build Command: `npm run build`.
- Output Directory: `dist`.
- Configura `VITE_API_URL` con la URL base pública del backend de Render, sin añadir `/api`.
- `frontend/vercel.json` redirige las rutas de la aplicación a `index.html`.

**Neon — base de datos**

- Configura `DATABASE_URL` en Render y ejecuta los archivos SQL en el orden descrito en [Base de datos](#base-de-datos).

## Flujo de trabajo del equipo

El historial de Git contiene las ramas `main`, `develop` y `feature/*`; también hay ramas con los prefijos `feat/*` y `fix/*`. El historial registra integraciones de ramas de trabajo en `develop` mediante Pull Requests y merges de `develop` a `main`. No hay una guía versionada que establezca requisitos de revisión o pruebas para contribuir.

## Limitaciones conocidas

- La conexión PostgreSQL configura `rejectUnauthorized: false`: usa SSL, pero no valida el certificado del servidor.
- `/health` responde sin comprobar la conexión a la base de datos; un fallo de PostgreSQL no necesariamente hará fallar ese health check.
- El esquema se aplica manualmente con los archivos SQL; el backend no ejecuta migraciones al arrancar.
- El script de pruebas del backend todavía no está configurado. El seed también requiere sustituir su marcador de hash antes de poder autenticar el usuario de desarrollo.

## Autores

Identidades que aparecen como autoras en el historial de Git:

- Jose Isamel Diaz Vidarte
-
- juan pablo zapata
- Natalia suarez
- ronald luna
- sebastian monsalve
