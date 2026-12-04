-- Finanzas Personales - Esquema PostgreSQL
-- Crear la BD:  createdb finanzas_personales
-- Ejecutar:     psql -d finanzas_personales -f db/schema/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name           VARCHAR(100)  NOT NULL,
  email          VARCHAR(150)  NOT NULL UNIQUE,
  password_hash  VARCHAR(255)  NOT NULL,
  currency       CHAR(3)       NOT NULL DEFAULT 'COP',
  base_budget    NUMERIC(14,2) NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name           VARCHAR(80)   NOT NULL,
  type           VARCHAR(7)    NOT NULL CHECK (type IN ('income','expense')),
  monthly_limit  NUMERIC(14,2) CHECK (monthly_limit IS NULL OR monthly_limit >= 0),
  color          VARCHAR(9),
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_category_user_name_type UNIQUE (user_id, name, type)
);
COMMENT ON COLUMN categories.monthly_limit IS 'Presupuesto mensual (solo categorías de gasto)';

CREATE TABLE IF NOT EXISTS transactions (
  id                INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id           INTEGER       NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id       INTEGER       NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  type              VARCHAR(7)    NOT NULL CHECK (type IN ('income','expense')),
  amount            NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  description       VARCHAR(255),
  transaction_date  DATE          NOT NULL,
  deleted_at        TIMESTAMPTZ   NULL,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ NULL;
CREATE INDEX IF NOT EXISTS idx_tx_user_date ON transactions (user_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_tx_user_cat  ON transactions (user_id, category_id);
