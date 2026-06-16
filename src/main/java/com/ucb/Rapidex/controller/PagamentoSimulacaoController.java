package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.controller.dto.PixChargeDto;
import com.ucb.Rapidex.service.PagamentoService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Endpoints de simulação de pagamento — disponíveis APENAS quando abacatepay.mock=true.
 * Nunca presente em produção.
 */
@RestController
@RequestMapping("/pagamentos/dev")
@ConditionalOnProperty(name = "abacatepay.mock", havingValue = "true")
public class PagamentoSimulacaoController {

    private final PagamentoService service;

    public PagamentoSimulacaoController(PagamentoService service) {
        this.service = service;
    }

    /**
     * Gera uma cobrança PIX falsa (mock) e já a registra como pendente.
     * Equivalente ao POST /pagamentos/pedido/{pedidoId}/pix mas sem chamar a AbacatePay.
     */
    @PostMapping("/pedido/{pedidoId}/pix")
    public ResponseEntity<PixChargeDto> gerarPixMock(
            @PathVariable UUID pedidoId,
            @RequestParam BigDecimal valor,
            @RequestParam(required = false) String descricao) {
        return ResponseEntity.ok(service.gerarPix(pedidoId, valor, descricao));
    }

    /**
     * Simula a confirmação de pagamento PIX (disparo do webhook) sem validação de assinatura.
     * Use após gerar o PIX para avançar o pedido para COMPLETED.
     */
    @PostMapping("/pedido/{pedidoId}/simular-pagamento")
    public ResponseEntity<Void> simularPagamento(@PathVariable UUID pedidoId) {
        service.simularPagamentoPago(pedidoId);
        return ResponseEntity.ok().build();
    }
}
