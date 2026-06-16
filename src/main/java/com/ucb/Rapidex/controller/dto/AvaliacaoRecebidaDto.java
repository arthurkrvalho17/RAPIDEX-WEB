package com.ucb.Rapidex.controller.dto;

public record AvaliacaoRecebidaDto(
        String nomeContratante,
        String servicoNome,
        Short nota,
        String comentario,
        String data) {
}
