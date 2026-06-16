package com.ucb.Rapidex.controller.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ResgateResponseDto(
        UUID id,
        BigDecimal valor,
        String tipoChave,
        String chavePix,
        String nomeTitular,
        OffsetDateTime criadoEm) {
}
