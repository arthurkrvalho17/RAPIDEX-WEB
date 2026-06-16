package com.ucb.Rapidex.controller.dto;

public record ReagendamentoPendenteDto(
        String agendamentoId,
        String pedidoId,
        String prestadorNome,
        String servicoNome,
        String dataAtual,
        String horaAtual,
        String dataReagendada,
        String horaReagendada
) {}
