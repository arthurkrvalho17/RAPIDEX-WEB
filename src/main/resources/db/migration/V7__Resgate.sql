CREATE TYPE tipo_chave_pix AS ENUM (
  'cpf',
  'cnpj',
  'email',
  'telefone',
  'aleatoria'
);

-- =====================================================
--  CONTA_RESGATE
--  Chave PIX cadastrada pelo prestador para receber
--  resgates do saldo. Uma conta por prestador.
-- =====================================================

CREATE TABLE conta_resgate (
  id            UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  prestador_id  UUID           NOT NULL UNIQUE REFERENCES prestador (id) ON DELETE CASCADE,
  tipo_chave    tipo_chave_pix NOT NULL,
  chave_pix     VARCHAR(140)   NOT NULL,
  nome_titular  VARCHAR(150)   NOT NULL,
  criado_em     TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_conta_resgate_prestador_id ON conta_resgate (prestador_id);


-- =====================================================
--  RESGATE
--  Histórico de resgates de saldo do prestador.
--  A chave PIX usada é copiada da conta_resgate no
--  momento da solicitação, preservando o histórico
--  mesmo que a conta seja editada ou removida depois.
-- =====================================================

CREATE TABLE resgate (
  id           UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  prestador_id UUID           NOT NULL REFERENCES prestador (id),
  valor        NUMERIC(10, 2) NOT NULL CHECK (valor > 0),
  tipo_chave   tipo_chave_pix NOT NULL,
  chave_pix    VARCHAR(140)   NOT NULL,
  nome_titular VARCHAR(150)   NOT NULL,
  criado_em    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_resgate_prestador_id ON resgate (prestador_id);
