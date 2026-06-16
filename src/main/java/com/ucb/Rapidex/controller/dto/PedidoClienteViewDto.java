package com.ucb.Rapidex.controller.dto;

import java.math.BigDecimal;

public record PedidoClienteViewDto(
        String id,
        String prestadorNome,
        String servicoNome,
        String dataSugerida,
        String horaSugerida,
        String status,
        String criadoEm,
        String pagamentoStatus,
        BigDecimal valor,
        Short notaAvaliacao
) {}
