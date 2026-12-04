INSERT INTO users (name, email, password_hash, currency, base_budget)
VALUES ('Usuario Demo', 'demo@finanzas.com', 'PEGA_AQUI_EL_HASH', 'COP', 0)
ON CONFLICT (email) DO NOTHING;
