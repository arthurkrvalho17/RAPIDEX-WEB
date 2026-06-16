package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.model.StatusChamado;
import com.ucb.Rapidex.repository.SuporteUsuarioRepository;
import com.ucb.Rapidex.service.ChamadoService;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.LinkedHashMap;
import java.util.Map;

@Controller
@RequestMapping("/suporte")
public class SuportePainelController {

    private final ChamadoService chamadoService;
    private final SuporteUsuarioRepository suporteUsuarioRepository;

    public SuportePainelController(ChamadoService chamadoService,
                                   SuporteUsuarioRepository suporteUsuarioRepository) {
        this.chamadoService = chamadoService;
        this.suporteUsuarioRepository = suporteUsuarioRepository;
    }

    @GetMapping(value = "/painel-data", produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public Map<String, Object> painelData(@AuthenticationPrincipal UserDetails userDetails) {
        var agente = suporteUsuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("nomeAgente", agente.getNome());
        data.put("emailAgente", agente.getEmail());
        data.put("stats", chamadoService.calcularStats());
        data.put("chamadosAberto", chamadoService.listarPorStatus(StatusChamado.ABERTO));
        data.put("chamadosEmAtendimento", chamadoService.listarPorStatus(StatusChamado.EM_ATENDIMENTO));
        data.put("chamadosRevisao", chamadoService.listarPorStatus(StatusChamado.AGUARDANDO_USUARIO));
        data.put("chamadosResolvidos", chamadoService.listarResolvidos());
        return data;
    }
}
