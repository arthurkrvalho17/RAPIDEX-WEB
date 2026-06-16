package com.ucb.Rapidex.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api/cep")
public class CepController {

    private final RestTemplate restTemplate;

    public CepController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @GetMapping("/{cep}")
    public ResponseEntity<Map<String, String>> buscarCep(@PathVariable String cep) {
        String cepLimpo = cep.replaceAll("[^0-9]", "");
        if (cepLimpo.length() != 8) {
            return ResponseEntity.badRequest().build();
        }
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> resposta = restTemplate.getForObject(
                    "https://viacep.com.br/ws/" + cepLimpo + "/json/",
                    Map.class
            );
            if (resposta == null || "true".equals(String.valueOf(resposta.get("erro")))) {
                return ResponseEntity.notFound().build();
            }
            var dados = Map.of(
                    "logradouro", nullSafe(resposta.get("logradouro")),
                    "bairro",     nullSafe(resposta.get("bairro")),
                    "cidade",     nullSafe(resposta.get("localidade")),
                    "uf",         nullSafe(resposta.get("uf")),
                    "cep",        nullSafe(resposta.get("cep"))
            );
            return ResponseEntity.ok(dados);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    private String nullSafe(Object value) {
        return value != null ? value.toString() : "";
    }
}
