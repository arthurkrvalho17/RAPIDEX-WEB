package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.controller.dto.ChamadoComentarioRequestDto;
import com.ucb.Rapidex.controller.dto.ChamadoComentarioResponseDto;
import com.ucb.Rapidex.controller.dto.ChamadoResponseDto;
import com.ucb.Rapidex.controller.dto.StatusUpdateDto;
import com.ucb.Rapidex.repository.SuporteUsuarioRepository;
import com.ucb.Rapidex.service.ChamadoService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@RestController
@RequestMapping("/suporte/chamados")
public class SuporteChamadoApiController {

    private final ChamadoService chamadoService;
    private final SuporteUsuarioRepository suporteUsuarioRepository;

    public SuporteChamadoApiController(ChamadoService chamadoService,
                                       SuporteUsuarioRepository suporteUsuarioRepository) {
        this.chamadoService = chamadoService;
        this.suporteUsuarioRepository = suporteUsuarioRepository;
    }

    @GetMapping("/{id}")
    public ChamadoResponseDto buscarPorId(@PathVariable UUID id) {
        return chamadoService.buscarPorId(id);
    }

    @PatchMapping("/{id}/status")
    public ChamadoResponseDto atualizarStatus(@PathVariable UUID id,
                                               @Valid @RequestBody StatusUpdateDto dto) {
        return chamadoService.atualizarStatus(id, dto.status());
    }

    @GetMapping("/{id}/comentarios")
    public List<ChamadoComentarioResponseDto> listarComentarios(@PathVariable UUID id) {
        return chamadoService.listarComentarios(id);
    }

    @PostMapping("/{id}/comentarios")
    public ChamadoComentarioResponseDto comentar(@PathVariable UUID id,
                                                  @Valid @RequestBody ChamadoComentarioRequestDto dto,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        var agente = suporteUsuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new NoSuchElementException("Agente nao encontrado"));
        return chamadoService.comentarComoSuporte(id, agente, dto.mensagem());
    }
}