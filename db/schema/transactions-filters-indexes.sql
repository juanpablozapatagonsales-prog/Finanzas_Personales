-- Finanzas Personales
-- Optimización de filtros de transacciones
-- PostgreSQL / Neon

-- Índice para búsquedas por usuario, tipo y rango de fechas.
-- Solo considera transacciones activas.

CREATE INDEX IF NOT EXISTS idx_transactions_user_type_date
ON public.transactions USING btree (
    user_id,
    type,
    transaction_date DESC
)
WHERE deleted_at IS NULL;
