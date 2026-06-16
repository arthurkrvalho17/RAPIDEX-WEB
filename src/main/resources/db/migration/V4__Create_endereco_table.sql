 CREATE TABLE endereco (
  id             UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  contratante_id UUID         NOT NULL REFERENCES contratante(id) ON DELETE CASCADE,
  logradouro     VARCHAR(200) NOT NULL,
  numero         VARCHAR(20)  NOT NULL,
  complemento    VARCHAR(100),
  bairro         VARCHAR(100),
  cidade         VARCHAR(100) NOT NULL,
  uf             uf_enum      NOT NULL,
  cep            VARCHAR(9)   NOT NULL,
  principal      BOOLEAN      NOT NULL DEFAULT FALSE,
  criado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_endereco_contratante_id ON endereco(contratante_id);
