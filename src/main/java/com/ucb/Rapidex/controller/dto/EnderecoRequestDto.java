package com.ucb.Rapidex.controller.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EnderecoRequestDto(
        @NotBlank @Size(max = 200) String logradouro,
        @NotBlank @Size(max = 20) String numero,
        @Size(max = 100) String complemento,
        @Size(max = 100) String bairro,
        @NotBlank @Size(max = 100) String cidade,
        @NotBlank @Size(max = 2) String uf,
        @NotBlank @Size(max = 9) String cep,
        boolean principal
) {}
