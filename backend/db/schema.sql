CREATE TABLE products (
  id           SERIAL PRIMARY KEY,
  name         TEXT NOT NULL,
  description  TEXT NOT NULL,
  price_cents  INTEGER NOT NULL CHECK (price_cents > 0)
);

CREATE TABLE orders (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      INTEGER NOT NULL REFERENCES products(id),
  quantity        INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  total_cents     INTEGER NOT NULL CHECK (total_cents > 0),
  customer_name   TEXT NOT NULL,
  customer_email  TEXT NOT NULL,
  customer_cpf    TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'paid', 'cancelled', 'failed')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payments (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id           UUID NOT NULL UNIQUE REFERENCES orders(id),
  provider           TEXT NOT NULL,          -- 'pagsmile' ou 'mock'
  provider_trade_no  TEXT UNIQUE,
  status             TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'paid', 'cancelled', 'failed')),
  qr_code            TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO products (name, description, price_cents) VALUES
  ('Caneca Dev', 'Caneca de cerâmica de 350 ml', 3990),
  ('Camiseta Git', 'Camiseta de algodão', 6990),
  ('Adesivos', 'Pacote com 10 adesivos', 1500);