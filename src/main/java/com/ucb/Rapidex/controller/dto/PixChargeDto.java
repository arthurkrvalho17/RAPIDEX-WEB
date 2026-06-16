package com.ucb.Rapidex.controller.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record PixChargeDto(
        String pixCode,
        String pixQrBase64,
        OffsetDateTime expiresAt,
        String status,
        BigDecimal valor
) {}
