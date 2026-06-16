package com.ucb.Rapidex.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Component
@ConditionalOnProperty(name = "abacatepay.mock", havingValue = "false", matchIfMissing = true)
public class AbacatePayClient implements AbacatePayGateway {

    private static final String PIX_CREATE = "/transparents/create";

    private final RestTemplate restTemplate;
    private final String baseUrl;
    private final String apiKey;

    public AbacatePayClient(
            RestTemplate restTemplate,
            @Value("${abacatepay.base-url:https://api.abacatepay.com/v2}") String baseUrl,
            @Value("${abacatepay.api-key}") String apiKey) {
        this.restTemplate = restTemplate;
        this.baseUrl = baseUrl;
        this.apiKey = apiKey;
    }

    @Override
    @SuppressWarnings("unchecked")
    public PixCharge criarCobrancaPix(BigDecimal valor, String externalId, String descricao) {
        var data = new LinkedHashMap<String, Object>();
        data.put("amount", valor.multiply(BigDecimal.valueOf(100)).intValue());
        data.put("externalId", externalId);
        if (descricao != null) data.put("description", descricao);

        var body = Map.of("method", "PIX", "data", data);

        var headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        var response = restTemplate.exchange(
                baseUrl + PIX_CREATE,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                Map.class
        );

        var payload = (Map<String, Object>) response.getBody();
        if (payload == null || !Boolean.TRUE.equals(payload.get("success"))) {
            throw new IllegalStateException("AbacatePay retornou erro ao criar cobrança PIX");
        }

        var pixData = (Map<String, Object>) payload.get("data");
        return new AbacatePayGateway.PixCharge(
                (String) pixData.get("id"),
                (String) pixData.get("brCode"),
                (String) pixData.get("brCodeBase64"),
                OffsetDateTime.parse((String) pixData.get("expiresAt"))
        );
    }
}
