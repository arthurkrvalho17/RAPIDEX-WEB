    -- ============================================================
    --  Rapidex — Dados de Exemplo
    --  Senha de todos os usuários: senha123
    --  Execute com: psql -U rapidex -d rapidexdb -f seed.sql
    -- ============================================================

    BEGIN;

    -- ============================================================
    --  USUARIOS
    --  tipo armazenado em lowercase (converter: .name().toLowerCase())
    -- ============================================================
    INSERT INTO usuario (id, email, senha_hash, tipo) VALUES
      ('00000001-0000-0000-0000-000000000001', 'joao@rapidex.com',   '$2a$10$npSRjeG5aeotLzY24ZvCyet7eKNQxXp3Y7zkcYsWy8V2xlUcSVWBi', 'prestador'),
      ('00000001-0000-0000-0000-000000000002', 'maria@rapidex.com',  '$2a$10$npSRjeG5aeotLzY24ZvCyet7eKNQxXp3Y7zkcYsWy8V2xlUcSVWBi', 'prestador'),
      ('00000001-0000-0000-0000-000000000003', 'carlos@rapidex.com', '$2a$10$npSRjeG5aeotLzY24ZvCyet7eKNQxXp3Y7zkcYsWy8V2xlUcSVWBi', 'contratante'),
      ('00000001-0000-0000-0000-000000000004', 'ana@rapidex.com',    '$2a$10$npSRjeG5aeotLzY24ZvCyet7eKNQxXp3Y7zkcYsWy8V2xlUcSVWBi', 'contratante'),
      ('00000001-0000-0000-0000-000000000005', 'pedro@rapidex.com',  '$2a$10$npSRjeG5aeotLzY24ZvCyet7eKNQxXp3Y7zkcYsWy8V2xlUcSVWBi', 'ambos');

    -- ============================================================
    --  PRESTADORES
    --  status: lowercase | uf: uppercase | area: dbValue com acento
    -- ============================================================
    INSERT INTO prestador (id, usuario_id, nome, telefone, status, cidade, uf, avaliacao_media, total_avaliacoes, criado_em) VALUES
      ('00000002-0000-0000-0000-000000000001', '00000001-0000-0000-0000-000000000001',
       'João Silva',  '(61) 99111-1111', 'online',  'Brasília',     'DF', 0.00, 0, NOW()),
      ('00000002-0000-0000-0000-000000000002', '00000001-0000-0000-0000-000000000002',
       'Maria Santos', '(11) 99222-2222', 'online',  'São Paulo',    'SP', 0.00, 0, NOW()),
      ('00000002-0000-0000-0000-000000000003', '00000001-0000-0000-0000-000000000005',
       'Pedro Rocha', '(21) 99333-3333', 'offline', 'Rio de Janeiro','RJ', 0.00, 0, NOW());

    INSERT INTO prestador_area_atuacao (prestador_id, area) VALUES
      ('00000002-0000-0000-0000-000000000001', 'Elétrica'),
      ('00000002-0000-0000-0000-000000000001', 'TI'),
      ('00000002-0000-0000-0000-000000000002', 'Limpeza'),
      ('00000002-0000-0000-0000-000000000002', 'Beleza'),
      ('00000002-0000-0000-0000-000000000003', 'Pet'),
      ('00000002-0000-0000-0000-000000000003', 'Aulas');

    -- ============================================================
    --  SERVICOS OFERECIDOS
    -- ============================================================
    INSERT INTO servico_oferecido (id, prestador_id, nome, descricao, preco_base, unidade_preco, criado_em) VALUES
      ('00000003-0000-0000-0000-000000000001', '00000002-0000-0000-0000-000000000001',
       'Instalação Elétrica',         'Instalação e manutenção de circuitos elétricos residenciais.', 150.00, 'por visita', NOW()),
      ('00000003-0000-0000-0000-000000000002', '00000002-0000-0000-0000-000000000001',
       'Manutenção de Computadores',  'Formatação, limpeza de vírus e upgrade de hardware.',          80.00,  'por hora',   NOW()),
      ('00000003-0000-0000-0000-000000000003', '00000002-0000-0000-0000-000000000002',
       'Limpeza Residencial',         'Limpeza completa de apartamentos e casas.',                    200.00, 'por visita', NOW()),
      ('00000003-0000-0000-0000-000000000004', '00000002-0000-0000-0000-000000000002',
       'Manicure e Pedicure',         'Esmaltação, cutilagem e tratamento das unhas.',                 70.00, 'por sessão', NOW()),
      ('00000003-0000-0000-0000-000000000005', '00000002-0000-0000-0000-000000000003',
       'Adestramento de Cães',        'Treino de obediência básica e comportamento.',                 120.00, 'por hora',   NOW()),
      ('00000003-0000-0000-0000-000000000006', '00000002-0000-0000-0000-000000000003',
       'Aulas de Matemática',         'Reforço escolar para ensino médio e fundamental.',              60.00, 'por hora',   NOW());

    -- ============================================================
    --  CONTRATANTES
    -- ============================================================
    INSERT INTO contratante (id, usuario_id, nome, telefone, criado_em) VALUES
      ('00000004-0000-0000-0000-000000000001', '00000001-0000-0000-0000-000000000003',
       'Carlos Oliveira', '(61) 98444-4444', NOW()),
      ('00000004-0000-0000-0000-000000000002', '00000001-0000-0000-0000-000000000004',
       'Ana Costa',       '(61) 98555-5555', NOW()),
      ('00000004-0000-0000-0000-000000000003', '00000001-0000-0000-0000-000000000005',
       'Pedro Rocha',     '(21) 99333-3333', NOW());

    -- ============================================================
    --  ENDEREÇOS
    -- ============================================================
    INSERT INTO endereco (id, contratante_id, logradouro, numero, complemento, bairro, cidade, uf, cep, principal, criado_em) VALUES
      ('00000005-0000-0000-0000-000000000001', '00000004-0000-0000-0000-000000000001',
       'SQS 308 Bloco A', '102', 'Apto 102', 'Asa Sul',   'Brasília', 'DF', '70362-010', TRUE,  NOW()),
      ('00000005-0000-0000-0000-000000000002', '00000004-0000-0000-0000-000000000002',
       'SQN 210 Bloco C', '305', NULL,        'Asa Norte', 'Brasília', 'DF', '70854-030', TRUE,  NOW());

    -- ============================================================
    --  PEDIDOS
    --  status: lowercase
    -- ============================================================

    -- 1. CONCLUÍDO — Carlos pediu Instalação Elétrica ao João (maio)
    INSERT INTO pedido (id, prestador_id, contratante_id, servico_id, status, data_sugerida, hora_sugerida, descricao, criado_em, atualizado_em) VALUES
      ('00000006-0000-0000-0000-000000000001',
       '00000002-0000-0000-0000-000000000001', '00000004-0000-0000-0000-000000000001',
       '00000003-0000-0000-0000-000000000001',
       'completed', '2026-05-10', '09:00',
       'Preciso instalar dois pontos de tomada na sala e verificar o quadro de disjuntores.',
       '2026-05-05 10:00:00-03', '2026-05-10 18:00:00-03');

    -- 2. CONCLUÍDO — Ana pediu Limpeza Residencial à Maria (maio)
    INSERT INTO pedido (id, prestador_id, contratante_id, servico_id, status, data_sugerida, hora_sugerida, descricao, criado_em, atualizado_em) VALUES
      ('00000006-0000-0000-0000-000000000002',
       '00000002-0000-0000-0000-000000000002', '00000004-0000-0000-0000-000000000002',
       '00000003-0000-0000-0000-000000000003',
       'completed', '2026-05-20', '08:00',
       'Apartamento de 2 quartos, banheiro, sala e cozinha. Limpeza pós-mudança.',
       '2026-05-15 14:00:00-03', '2026-05-20 17:00:00-03');

    -- 3. CONCLUÍDO — Carlos pediu Manicure à Maria (junho)
    INSERT INTO pedido (id, prestador_id, contratante_id, servico_id, status, data_sugerida, hora_sugerida, descricao, criado_em, atualizado_em) VALUES
      ('00000006-0000-0000-0000-000000000003',
       '00000002-0000-0000-0000-000000000002', '00000004-0000-0000-0000-000000000001',
       '00000003-0000-0000-0000-000000000004',
       'completed', '2026-06-01', '14:00',
       'Esmaltação em gel e cutilagem completa.',
       '2026-05-28 09:00:00-03', '2026-06-01 16:00:00-03');

    -- 4. ACEITO — Ana pediu Manutenção de Computadores ao João (futuro)
    INSERT INTO pedido (id, prestador_id, contratante_id, servico_id, status, data_sugerida, hora_sugerida, descricao, criado_em, atualizado_em) VALUES
      ('00000006-0000-0000-0000-000000000004',
       '00000002-0000-0000-0000-000000000001', '00000004-0000-0000-0000-000000000002',
       '00000003-0000-0000-0000-000000000002',
       'accepted', '2026-06-20', '10:00',
       'Notebook travando com frequência, suspeito de vírus.',
       '2026-06-10 11:00:00-03', '2026-06-11 09:00:00-03');

    -- 5. PENDENTE — Carlos pediu Aulas de Matemática ao Pedro
    INSERT INTO pedido (id, prestador_id, contratante_id, servico_id, status, data_sugerida, hora_sugerida, descricao, criado_em, atualizado_em) VALUES
      ('00000006-0000-0000-0000-000000000005',
       '00000002-0000-0000-0000-000000000003', '00000004-0000-0000-0000-000000000001',
       '00000003-0000-0000-0000-000000000006',
       'pending', '2026-06-25', '18:00',
       'Filho no 9º ano com dificuldades em álgebra e geometria.',
       '2026-06-13 20:00:00-03', '2026-06-13 20:00:00-03');

    -- 6. RECUSADO — Ana pediu Adestramento ao Pedro
    INSERT INTO pedido (id, prestador_id, contratante_id, servico_id, status, data_sugerida, hora_sugerida, descricao, criado_em, atualizado_em) VALUES
      ('00000006-0000-0000-0000-000000000006',
       '00000002-0000-0000-0000-000000000003', '00000004-0000-0000-0000-000000000002',
       '00000003-0000-0000-0000-000000000005',
       'refused', '2026-06-18', '09:00',
       'Cachorro Golden Retriever de 3 anos, latidos excessivos.',
       '2026-06-08 16:00:00-03', '2026-06-09 10:00:00-03');

    -- ============================================================
    --  AGENDAMENTOS (para pedidos accepted e completed)
    --  status: lowercase
    -- ============================================================
    INSERT INTO agendamento (id, pedido_id, data, hora_inicio, status, confirmado_prestador, criado_em) VALUES
      ('00000007-0000-0000-0000-000000000001', '00000006-0000-0000-0000-000000000001',
       '2026-05-10', '09:00', 'concluido', TRUE,  '2026-05-06 08:00:00-03'),
      ('00000007-0000-0000-0000-000000000002', '00000006-0000-0000-0000-000000000002',
       '2026-05-20', '08:00', 'concluido', TRUE,  '2026-05-16 10:00:00-03'),
      ('00000007-0000-0000-0000-000000000003', '00000006-0000-0000-0000-000000000003',
       '2026-06-01', '14:00', 'concluido', TRUE,  '2026-05-29 11:00:00-03'),
      ('00000007-0000-0000-0000-000000000004', '00000006-0000-0000-0000-000000000004',
       '2026-06-20', '10:00', 'agendado',  FALSE, '2026-06-11 09:00:00-03');

    -- ============================================================
    --  PAGAMENTOS (para pedidos completed — status pago)
    --  status: lowercase
    -- ============================================================
    INSERT INTO pagamento (id, pedido_id, valor, status, pago_em, criado_em) VALUES
      ('00000008-0000-0000-0000-000000000001', '00000006-0000-0000-0000-000000000001',
       150.00, 'pago', '2026-05-10 18:30:00-03', '2026-05-10 08:00:00-03'),
      ('00000008-0000-0000-0000-000000000002', '00000006-0000-0000-0000-000000000002',
       200.00, 'pago', '2026-05-20 17:30:00-03', '2026-05-20 07:00:00-03'),
      ('00000008-0000-0000-0000-000000000003', '00000006-0000-0000-0000-000000000003',
        70.00, 'pago', '2026-06-01 16:30:00-03', '2026-06-01 13:00:00-03');

    -- ============================================================
    --  AVALIACOES (para pedidos completed)
    --  Trigger atualiza avaliacao_media do prestador automaticamente
    -- ============================================================
    INSERT INTO avaliacao (id, pedido_id, avaliador_id, nota, comentario, criado_em) VALUES
      ('00000009-0000-0000-0000-000000000001', '00000006-0000-0000-0000-000000000001',
       '00000001-0000-0000-0000-000000000003', 5,
       'Excelente serviço! João foi pontual, trabalho impecável e preço justo.',
       '2026-05-11 10:00:00-03'),
      ('00000009-0000-0000-0000-000000000002', '00000006-0000-0000-0000-000000000002',
       '00000001-0000-0000-0000-000000000004', 4,
       'Maria fez um ótimo trabalho, apartamento ficou impecável. Só demorou um pouco mais que o esperado.',
       '2026-05-21 09:00:00-03'),
      ('00000009-0000-0000-0000-000000000003', '00000006-0000-0000-0000-000000000003',
       '00000001-0000-0000-0000-000000000003', 5,
       'Maria é incrível! Super cuidadosa e o acabamento ficou perfeito.',
       '2026-06-02 11:00:00-03');

    -- ============================================================
    --  SUPORTE — agente interno
    -- ============================================================
    INSERT INTO suporte_usuario (id, nome, email, senha_hash, ativo, criado_em) VALUES
      ('0000000a-0000-0000-0000-000000000001',
       'Admin Suporte', 'suporte@rapidex.com',
       '$2a$10$npSRjeG5aeotLzY24ZvCyet7eKNQxXp3Y7zkcYsWy8V2xlUcSVWBi',
       TRUE, NOW());

    -- ============================================================
    --  CHAMADOS
    --  tipo_evento e status armazenados em UPPERCASE (.name() sem toLowerCase)
    --  prioridade definida automaticamente pelo trigger
    -- ============================================================
    INSERT INTO chamado (id, usuario_id, titulo, descricao, tipo_evento, status, criado_em, atualizado_em) VALUES
      ('0000000b-0000-0000-0000-000000000001',
       '00000001-0000-0000-0000-000000000003',
       'Dúvida sobre reembolso de pagamento',
       'Realizei um pagamento PIX mas o prestador não compareceu. Como solicito o reembolso?',
       'PAGAMENTO', 'ABERTO', NOW(), NOW()),
      ('0000000b-0000-0000-0000-000000000002',
       '00000001-0000-0000-0000-000000000004',
       'Serviço realizado de forma inadequada',
       'A limpeza foi feita de forma superficial e vários pontos foram ignorados.',
       'RECLAMACAO', 'RESOLVIDO', '2026-05-22 10:00:00-03', '2026-05-23 15:00:00-03');

    COMMIT;
