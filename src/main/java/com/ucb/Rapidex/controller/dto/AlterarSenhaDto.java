package com.ucb.Rapidex.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AlterarSenhaDto(
        @NotBlank String senhaAtual,
        @NotBlank @Size(min = 6, message = "A nova senha deve ter ao menos 6 caracteres") String novaSenha
) {}
