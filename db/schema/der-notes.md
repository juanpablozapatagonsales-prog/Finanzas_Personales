# DER y notas técnicas — Finanzas Personales

Motor: **PostgreSQL**. Script: [`schema.sql`](./schema.sql). Consultas analíticas: [`../queries/dashboard.sql`](../queries/dashboard.sql).

## Diagrama Entidad-Relación

```mermaid
erDiagram
  USERS ||--o{ CATEGORIES : "crea"
  USERS ||--o{ TRANSACTIONS : "registra"
  CATEGORIES ||--o{ TRANSACTIONS : "clasifica"

  USERS {
    int id PK
    varchar name
    varchar email UK
    varchar password_hash
    char currency
    decimal base_budget
    timestamp created_at
  }
  CATEGORIES {
    int id PK
    int user_id FK
    varchar name
    varchar type "income|expense"
    decimal monthly_limit "nullable"
    varchar color
  }
  TRANSACTIONS {
    int id PK
    int user_id FK
    int category_id FK
    varchar type "income|expense"
    decimal amount
    varchar description
    date transaction_date
  }
```

## Relaciones
- Un **usuario** tiene muchas **categorías** y muchas **transacciones** (1:N, `ON DELETE CASCADE`).
- Una **categoría** clasifica muchas **transacciones** (1:N, `ON DELETE RESTRICT`: no se borra una categoría con movimientos).

## Decisiones de diseño
- `NUMERIC(14,2)` para dinero (nunca FLOAT). Ojo: `pg` devuelve NUMERIC y COUNT como *string*; el backend los convierte con `Number()`.
- Claves primarias `GENERATED ALWAYS AS IDENTITY`; tipo de movimiento con `CHECK (type IN ('income','expense'))`; fechas de auditoría en `TIMESTAMPTZ`.
- `monthly_limit` vive en la categoría → presupuesto por categoría y alerta al superarlo.
- `UNIQUE (user_id, name, type)` evita categorías duplicadas por usuario.
- Índices `(user_id, transaction_date)` y `(user_id, category_id)` aceleran los filtros y los `GROUP BY` del dashboard.
- Rangos de fecha con `>= inicio AND < inicio del mes siguiente` (usa el índice, a diferencia de `MONTH()`).

## Consultas analíticas
1. **Balance mensual**: `SUM(amount) FILTER (WHERE type = ...)` sobre el rango del mes → ingresos, gastos y balance en una sola pasada.
2. **Distribución por categoría**: `JOIN` + `GROUP BY categoría` con `SUM(amount)`; trae `monthly_limit` para calcular `% de presupuesto usado`.
