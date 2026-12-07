
-- Finanzas Personales
-- Tabla de presupuestos mensuales por usuario y categoría.
-- PostgreSQL / Neon

CREATE TABLE IF NOT EXISTS public.budgets (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL
        REFERENCES public.users(id) ON DELETE CASCADE,

    category_id INTEGER NOT NULL
        REFERENCES public.categories(id) ON DELETE CASCADE,

    month DATE NOT NULL,

    amount NUMERIC(14,2) NOT NULL
        CHECK (amount >= 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_budgets_month_start
        CHECK (EXTRACT(DAY FROM month) = 1),

    CONSTRAINT uq_budgets_user_category_month
        UNIQUE (user_id, category_id, month)
);

DO $$
DECLARE
        category_fk_name TEXT;
        category_fk_cascades BOOLEAN;
BEGIN
        SELECT conname, confdeltype = 'c'
          INTO category_fk_name, category_fk_cascades
          FROM pg_constraint
         WHERE conrelid = 'public.budgets'::regclass
           AND confrelid = 'public.categories'::regclass
           AND contype = 'f'
           AND pg_get_constraintdef(oid) LIKE 'FOREIGN KEY (category_id)%'
         LIMIT 1;

        IF category_fk_name IS NULL OR NOT category_fk_cascades THEN
            IF category_fk_name IS NOT NULL THEN
                EXECUTE format(
                    'ALTER TABLE public.budgets DROP CONSTRAINT %I',
                    category_fk_name
                );
            END IF;

            ALTER TABLE public.budgets
                ADD CONSTRAINT budgets_category_id_fkey
                FOREIGN KEY (category_id)
                REFERENCES public.categories(id)
                ON DELETE CASCADE;
        END IF;
END $$;

-- Índice para consultar los presupuestos de un usuario por mes.
CREATE INDEX IF NOT EXISTS idx_budgets_user_month
    ON public.budgets (user_id, month DESC);

-- Índice para consultar presupuestos por categoría.
CREATE INDEX IF NOT EXISTS idx_budgets_category
    ON public.budgets (category_id);
