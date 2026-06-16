package com.ucb.Rapidex.controller.dto;

import java.util.UUID;

public record EnderecoResponseDto(
        UUID id,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String uf,
        String cep,
        boolean principal
) {}
