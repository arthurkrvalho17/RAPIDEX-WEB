package com.ucb.Rapidex.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "pagamento")
public class Pagamento {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "pedido_id", nullable = false, unique = true)
    private UUID pedidoId;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal valor;

    @Column(nullable = false)
    private StatusPagamento status;

    @Column(name = "pago_em")
    private OffsetDateTime pagoEm;

    @Column(name = "abacatepay_id", length = 100)
    private String abacatepayId;

    @Column(name = "pix_code", columnDefinition = "TEXT")
    private String pixCode;

    @Column(name = "pix_qr_base64", columnDefinition = "TEXT")
    private String pixQrBase64;

    @Column(name = "expires_at")
    private OffsetDateTime expiresAt;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getPedidoId() {
        return pedidoId;
    }

    public void setPedidoId(UUID pedidoId) {
        this.pedidoId = pedidoId;
    }

    public BigDecimal getValor() {
        return valor;
    }

    public void setValor(BigDecimal valor) {
        this.valor = valor;
    }

    public StatusPagamento getStatus() {
        return status;
    }

    public void setStatus(StatusPagamento status) {
        this.status = status;
    }

    public OffsetDateTime getPagoEm() {
        return pagoEm;
    }

    public void setPagoEm(OffsetDateTime pagoEm) {
        this.pagoEm = pagoEm;
    }

    public String getAbacatepayId() { return abacatepayId; }
    public void setAbacatepayId(String abacatepayId) { this.abacatepayId = abacatepayId; }

    public String getPixCode() { return pixCode; }
    public void setPixCode(String pixCode) { this.pixCode = pixCode; }

    public String getPixQrBase64() { return pixQrBase64; }
    public void setPixQrBase64(String pixQrBase64) { this.pixQrBase64 = pixQrBase64; }

    public OffsetDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(OffsetDateTime expiresAt) { this.expiresAt = expiresAt; }

    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(OffsetDateTime criadoEm) { this.criadoEm = criadoEm; }
}
