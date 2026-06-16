package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.repository.UsuarioRepository;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.NoSuchElementException;

@Controller
public class UnificadoPainelController {

    private final UsuarioRepository usuarioRepository;

    public UnificadoPainelController(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping("/conta")
    public String conta(@AuthenticationPrincipal UserDetails userDetails) {
        var usuario = usuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));

        return switch (usuario.getTipoUsuario()) {
            case PRESTADOR -> "redirect:/painel";
            case CONTRATANTE, AMBOS -> "redirect:/cliente/painel";
        };
    }
}
