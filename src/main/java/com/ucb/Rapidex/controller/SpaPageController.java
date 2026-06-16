package com.ucb.Rapidex.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Serve o shell da SPA React para todas as rotas de página. A autorização de
 * cada rota continua a cargo do SecurityConfiguration/SuporteSecurityConfiguration
 * (ambos inalterados); este controller só decide o que é devolvido depois que
 * o acesso já foi liberado.
 */
@Controller
public class SpaPageController {

    @GetMapping({"/login", "/cadastro", "/painel", "/cliente/painel", "/suporte/login", "/suporte/painel"})
    public String spaShell() {
        return "forward:/index.html";
    }
}
