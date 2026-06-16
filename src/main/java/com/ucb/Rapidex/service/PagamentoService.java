package com.ucb.Rapidex.service;

import com.ucb.Rapidex.controller.dto.PixChargeDto;
import com.ucb.Rapidex.model.Pagamento;
import com.ucb.Rapidex.model.StatusPagamento;
import com.ucb.Rapidex.model.StatusPedido;
import com.ucb.Rapidex.repository.PagamentoRepository;
import com.ucb.Rapidex.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class PagamentoService {

    private final PagamentoRepository repository;
    private final PedidoRepository pedidoRepository;
    private final AbacatePayGateway abacatePayGateway;

    @Value("${abacatepay.webhook-secret}")
    private String webhookSecret;

    public PagamentoService(PagamentoRepository repository,
                            PedidoRepository pedidoRepository,
                            AbacatePayGateway abacatePayGateway) {
        this.repository = repository;
        this.pedidoRepository = pedidoRepository;
        this.abacatePayGateway = abacatePayGateway;
    }

    public Pagamento salvar(Pagamento pagamento) {
        return repository.save(pagamento);
    }

    public Pagamento obterPorId(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Pagamento não encontrado: " + id));
    }

    public Pagamento obterPorPedido(UUID pedidoId) {
        return repository.findByPedidoId(pedidoId)
                .orElseThrow(() -> new NoSuchElementException("Pagamento não encontrado para o pedido: " + pedidoId));
    }

    @Transactional
    public PixChargeDto gerarPix(UUID pedidoId, BigDecimal valor, String descricao) {
        var pagamento = repository.findByPedidoId(pedidoId).orElseGet(() -> {
            var p = new Pagamento();
            p.setPedidoId(pedidoId);
            p.setValor(valor);
            p.setStatus(StatusPagamento.PENDENTE);
            p.setCriadoEm(OffsetDateTime.now());
            return p;
        });

        if (pagamento.getStatus() == StatusPagamento.PAGO) {
            throw new IllegalStateException("Este pedido já foi pago.");
        }

        var pix = abacatePayGateway.criarCobrancaPix(valor, pedidoId.toString(), descricao);

        pagamento.setAbacatepayId(pix.id());
        pagamento.setPixCode(pix.brCode());
        pagamento.setPixQrBase64(pix.brCodeBase64());
        pagamento.setExpiresAt(pix.expiresAt());
        repository.save(pagamento);

        return new PixChargeDto(
                pix.brCode(),
                pix.brCodeBase64(),
                pix.expiresAt(),
                pagamento.getStatus().name().toLowerCase(),
                valor
        );
    }

    public PixChargeDto obterPixPorPedido(UUID pedidoId) {
        var pagamento = obterPorPedido(pedidoId);
        if (pagamento.getPixCode() == null) {
            throw new IllegalStateException("Nenhuma cobrança PIX gerada para este pedido.");
        }
        return new PixChargeDto(
                pagamento.getPixCode(),
                pagamento.getPixQrBase64(),
                pagamento.getExpiresAt(),
                pagamento.getStatus().name().toLowerCase(),
                pagamento.getValor()
        );
    }

    @Transactional
    public void processarWebhook(String rawBody, String signatureHeader) {
        validarAssinatura(rawBody, signatureHeader);

        // O AbacatePay envia o id da cobrança no body como JSON simples.
        // Extrai o abacatepayId do campo "id" dentro de "data" usando parsing manual
        // para evitar dependência de uma lib extra.
        String abacatepayId = extrairCampo(rawBody, "\"id\"");
        if (abacatepayId == null) return;

        repository.findByAbacatepayId(abacatepayId).ifPresent(pagamento -> {
            pagamento.setStatus(StatusPagamento.PAGO);
            pagamento.setPagoEm(OffsetDateTime.now());
            repository.save(pagamento);

            pedidoRepository.findById(pagamento.getPedidoId()).ifPresent(pedido -> {
                if (pedido.getStatus() == StatusPedido.ACCEPTED) {
                    pedido.setStatus(StatusPedido.COMPLETED);
                    pedido.setAtualizadoEm(OffsetDateTime.now());
                    pedidoRepository.save(pedido);
                }
            });
        });
    }

    @Transactional
    public void simularPagamentoPago(UUID pedidoId) {
        var pagamento = repository.findByPedidoId(pedidoId)
                .orElseThrow(() -> new NoSuchElementException(
                        "Nenhuma cobrança PIX gerada para o pedido: " + pedidoId +
                        ". Gere o PIX primeiro via POST /pagamentos/pedido/{id}/pix"));

        if (pagamento.getStatus() == StatusPagamento.PAGO) {
            throw new IllegalStateException("Este pedido já foi pago.");
        }

        pagamento.setStatus(StatusPagamento.PAGO);
        pagamento.setPagoEm(OffsetDateTime.now());
        repository.save(pagamento);

        pedidoRepository.findById(pagamento.getPedidoId()).ifPresent(pedido -> {
            if (pedido.getStatus() == StatusPedido.ACCEPTED) {
                pedido.setStatus(StatusPedido.COMPLETED);
                pedido.setAtualizadoEm(OffsetDateTime.now());
                pedidoRepository.save(pedido);
            }
        });
    }

    private void validarAssinatura(String rawBody, String signatureHeader) {
        if (signatureHeader == null || signatureHeader.isBlank()) {
            throw new IllegalArgumentException("Header X-Webhook-Signature ausente.");
        }
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] computed = mac.doFinal(rawBody.getBytes(StandardCharsets.UTF_8));
            byte[] received = Base64.getDecoder().decode(signatureHeader);
            if (!MessageDigest.isEqual(computed, received)) {
                throw new IllegalArgumentException("Assinatura do webhook inválida.");
            }
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Falha ao validar assinatura do webhook.");
        }
    }

    private String extrairCampo(String json, String chave) {
        int idx = json.indexOf(chave);
        if (idx < 0) return null;
        int colon = json.indexOf(':', idx);
        if (colon < 0) return null;
        int start = json.indexOf('"', colon + 1);
        if (start < 0) return null;
        int end = json.indexOf('"', start + 1);
        if (end < 0) return null;
        return json.substring(start + 1, end);
    }
}
