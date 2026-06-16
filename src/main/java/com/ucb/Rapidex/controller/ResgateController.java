package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.controller.dto.ContaResgateRequestDto;
import com.ucb.Rapidex.controller.dto.ContaResgateResponseDto;
import com.ucb.Rapidex.controller.dto.ResgateRequestDto;
import com.ucb.Rapidex.controller.dto.ResgateResponseDto;
import com.ucb.Rapidex.model.ContaResgate;
import com.ucb.Rapidex.model.Resgate;
import com.ucb.Rapidex.service.ResgateService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/prestador")
public class ResgateController {

    private final ResgateService service;

    public ResgateController(ResgateService service) {
        this.service = service;
    }

    @GetMapping("/conta-resgate")
    public ResponseEntity<ContaResgateResponseDto> obterContaResgate(@AuthenticationPrincipal UserDetails userDetails) {
        var prestador = service.getPrestadorPorEmail(userDetails.getUsername());
        return service.getContaResgate(prestador.getId())
                .map(conta -> ResponseEntity.ok(toResponseDto(conta)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping("/conta-resgate")
    public ResponseEntity<ContaResgateResponseDto> salvarContaResgate(
            @RequestBody ContaResgateRequestDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        var prestador = service.getPrestadorPorEmail(userDetails.getUsername());
        var conta = service.salvarContaResgate(prestador.getId(), dto);
        return ResponseEntity.ok(toResponseDto(conta));
    }

    @DeleteMapping("/conta-resgate")
    public ResponseEntity<Void> removerContaResgate(@AuthenticationPrincipal UserDetails userDetails) {
        var prestador = service.getPrestadorPorEmail(userDetails.getUsername());
        service.removerContaResgate(prestador.getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/resgates")
    public ResponseEntity<List<ResgateResponseDto>> listarResgates(@AuthenticationPrincipal UserDetails userDetails) {
        var prestador = service.getPrestadorPorEmail(userDetails.getUsername());
        var lista = service.listarResgates(prestador.getId()).stream()
                .map(this::toResponseDto).toList();
        return ResponseEntity.ok(lista);
    }

    @PostMapping("/resgates")
    public ResponseEntity<ResgateResponseDto> solicitarResgate(
            @RequestBody ResgateRequestDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        var prestador = service.getPrestadorPorEmail(userDetails.getUsername());
        var resgate = service.solicitarResgate(prestador.getId(), dto.valor());
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponseDto(resgate));
    }

    private ContaResgateResponseDto toResponseDto(ContaResgate conta) {
        return new ContaResgateResponseDto(
                conta.getId(),
                conta.getTipoChave().name(),
                conta.getChavePix(),
                conta.getNomeTitular(),
                conta.getAtualizadoEm());
    }

    private ResgateResponseDto toResponseDto(Resgate resgate) {
        return new ResgateResponseDto(
                resgate.getId(),
                resgate.getValor(),
                resgate.getTipoChave().name(),
                resgate.getChavePix(),
                resgate.getNomeTitular(),
                resgate.getCriadoEm());
    }
}
