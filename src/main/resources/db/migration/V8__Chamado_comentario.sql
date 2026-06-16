CREATE TYPE autor_tipo_comentario AS ENUM (
    'SUPORTE',
    'USUARIO'
);

-- =====================================================
--  CHAMADO_COMENTARIO
--  Histórico de mensagens trocadas em um chamado.
--  Suporte pode comentar livremente; o usuário só pode
--  comentar depois que o suporte tiver respondido pelo
--  menos uma vez (regra aplicada em ChamadoService).
-- =====================================================

CREATE TABLE chamado_comentario (
    id          UUID                  PRIMARY KEY DEFAULT gen_random_uuid(),
    chamado_id  UUID                  NOT NULL REFERENCES chamado(id) ON DELETE CASCADE,
    autor_tipo  autor_tipo_comentario NOT NULL,
    autor_id    UUID                  NOT NULL,
    autor_nome  VARCHAR(150)          NOT NULL,
    mensagem    TEXT                  NOT NULL,
    criado_em   TIMESTAMPTZ           NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chamado_comentario_chamado_id ON chamado_comentario (chamado_id);
