package com.ucb.Rapidex.controller.dto;

import com.ucb.Rapidex.model.AutorTipoComentario;

import java.time.OffsetDateTime;
import java.util.UUID;

public record ChamadoComentarioResponseDto(
        UUID id,
        AutorTipoComentario autorTipo,
        String autorNome,
        String mensagem,
        OffsetDateTime criadoEm) {
}
