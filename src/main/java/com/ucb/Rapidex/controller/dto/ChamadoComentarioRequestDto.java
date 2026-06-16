package com.ucb.Rapidex.controller.dto;

import jakarta.validation.constraints.NotBlank;

public record ChamadoComentarioRequestDto(@NotBlank String mensagem) {
}
