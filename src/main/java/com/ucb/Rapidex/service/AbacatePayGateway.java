package com.ucb.Rapidex.service;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public interface AbacatePayGateway {

    record PixCharge(
            String id,
            String brCode,
            String brCodeBase64,
            OffsetDateTime expiresAt
    ) {}

    PixCharge criarCobrancaPix(BigDecimal valor, String externalId, String descricao);
}
