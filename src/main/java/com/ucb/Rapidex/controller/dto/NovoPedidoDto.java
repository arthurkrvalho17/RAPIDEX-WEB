package com.ucb.Rapidex.controller.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record NovoPedidoDto(
        @NotNull UUID prestadorId,
        UUID servicoId,
        LocalDate dataSugerida,
        LocalTime horaSugerida,
        String descricao
) {}
