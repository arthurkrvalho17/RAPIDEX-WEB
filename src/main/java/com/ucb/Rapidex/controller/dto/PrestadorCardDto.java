package com.ucb.Rapidex.controller.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record PrestadorCardDto(
        UUID id,
        String nome,
        String cidade,
        String uf,
        BigDecimal avaliacaoMedia,
        int totalAvaliacoes,
        List<String> areas,
        List<ServicoItemDto> servicos,
        String fotoUrl
) {
    public record ServicoItemDto(UUID id, String nome, BigDecimal precoBase, String unidadePreco) {}
}
