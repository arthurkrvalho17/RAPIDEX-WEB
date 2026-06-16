package com.ucb.Rapidex.controller.dto;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ContaResgateResponseDto(
        UUID id,
        String tipoChave,
        String chavePix,
        String nomeTitular,
        OffsetDateTime atualizadoEm) {
}
