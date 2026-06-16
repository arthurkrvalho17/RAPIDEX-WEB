package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.controller.dto.*;
import com.ucb.Rapidex.model.AreaAtuacao;
import com.ucb.Rapidex.model.TipoEvento;
import com.ucb.Rapidex.model.TipoUsuario;
import com.ucb.Rapidex.repository.UsuarioRepository;
import com.ucb.Rapidex.service.ClienteService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;

@RestController
@RequestMapping("/api/cliente")
public class ClienteApiController {

    private final ClienteService clienteService;
    private final UsuarioRepository usuarioRepository;

    @Value("${abacatepay.mock:false}")
    private boolean abacatePayMock;

    public ClienteApiController(ClienteService clienteService, UsuarioRepository usuarioRepository) {
        this.clienteService = clienteService;
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping("/painel-data")
    public ResponseEntity<Map<String, Object>> painelData(@AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails.getUsername();
        var usuario = clienteService.getUsuarioPorEmail(email);
        var contratante = clienteService.getContratantePorEmail(email);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("contratante", contratante);
        data.put("usuarioEmail", usuario.getEmail());
        data.put("pedidos", clienteService.getPedidos(contratante.getId()));
        data.put("enderecos", clienteService.getEnderecos(contratante.getId()));
        data.put("chamados", clienteService.getMeusChamados(usuario.getId()));
        data.put("reagendamentos", clienteService.getReagendamentosPendentes(contratante.getId()));
        data.put("isAmbos", usuario.getTipoUsuario() == TipoUsuario.AMBOS);
        data.put("tiposEvento", Arrays.stream(TipoEvento.values())
                .map(t -> new OpcaoDto(t.name(), t.label)).toList());
        data.put("areasAtuacao", Arrays.stream(AreaAtuacao.values())
                .map(AreaAtuacao::getDbValue).toList());
        data.put("abacatePayMock", abacatePayMock);
        return ResponseEntity.ok(data);
    }

    @GetMapping("/prestadores")
    public ResponseEntity<List<PrestadorCardDto>> buscarPrestadores(
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String cidade,
            @AuthenticationPrincipal UserDetails userDetails) {
        var usuario = clienteService.getUsuarioPorEmail(userDetails.getUsername());
        return ResponseEntity.ok(clienteService.buscarPrestadores(area, cidade, usuario.getId()));
    }

    @PostMapping("/pedidos")
    public ResponseEntity<Void> criarPedido(@Valid @RequestBody NovoPedidoDto dto,
                                            @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        clienteService.criarPedido(contratante.getId(), dto);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/enderecos")
    public ResponseEntity<List<EnderecoResponseDto>> listarEnderecos(
            @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        var lista = clienteService.getEnderecos(contratante.getId()).stream()
                .map(e -> new EnderecoResponseDto(e.getId(), e.getLogradouro(), e.getNumero(),
                        e.getComplemento(), e.getBairro(), e.getCidade(), e.getUf(), e.getCep(), e.isPrincipal()))
                .toList();
        return ResponseEntity.ok(lista);
    }

    @PostMapping("/enderecos")
    public ResponseEntity<EnderecoResponseDto> adicionarEndereco(
            @Valid @RequestBody EnderecoRequestDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        var e = clienteService.adicionarEndereco(contratante.getId(), dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                new EnderecoResponseDto(e.getId(), e.getLogradouro(), e.getNumero(),
                        e.getComplemento(), e.getBairro(), e.getCidade(), e.getUf(), e.getCep(), e.isPrincipal()));
    }

    @DeleteMapping("/enderecos/{id}")
    public ResponseEntity<Void> removerEndereco(@PathVariable UUID id,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        clienteService.removerEndereco(id, contratante.getId());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/enderecos/{id}/principal")
    public ResponseEntity<Void> definirPrincipal(@PathVariable UUID id,
                                                 @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        clienteService.definirPrincipal(id, contratante.getId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/perfil")
    public ResponseEntity<Void> atualizarPerfil(@Valid @RequestBody AtualizarPerfilClienteDto dto,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        clienteService.atualizarPerfil(userDetails.getUsername(), dto);
        return ResponseEntity.ok().build();
    }

    @PostMapping(value = "/perfil/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadFoto(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        String url = clienteService.uploadFoto(contratante.getId(), file);
        return ResponseEntity.ok(Map.of("fotoUrl", url));
    }

    @PostMapping("/senha")
    public ResponseEntity<Void> alterarSenha(@Valid @RequestBody AlterarSenhaDto dto,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        clienteService.alterarSenha(userDetails.getUsername(), dto);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/chamados")
    public ResponseEntity<ChamadoResponseDto> criarChamado(
            @Valid @RequestBody ChamadoRequestDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        var usuario = clienteService.getUsuarioPorEmail(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(clienteService.criarChamado(usuario.getId(), dto));
    }

    @GetMapping("/chamados/{id}/comentarios")
    public ResponseEntity<List<ChamadoComentarioResponseDto>> listarComentariosChamado(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails userDetails) {
        var usuario = clienteService.getUsuarioPorEmail(userDetails.getUsername());
        return ResponseEntity.ok(clienteService.listarComentariosChamado(usuario.getId(), id));
    }

    @PostMapping("/chamados/{id}/comentarios")
    public ResponseEntity<ChamadoComentarioResponseDto> comentarChamado(
            @PathVariable UUID id,
            @Valid @RequestBody ChamadoComentarioRequestDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        var usuario = clienteService.getUsuarioPorEmail(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(clienteService.comentarChamado(usuario.getId(), id, dto));
    }

    @PostMapping("/pedidos/{pedidoId}/pix")
    public ResponseEntity<PixChargeDto> gerarPix(
            @PathVariable UUID pedidoId,
            @RequestParam(required = false) BigDecimal valor,
            @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(clienteService.gerarPixParaPedido(contratante.getId(), pedidoId, valor));
    }

    @GetMapping("/pedidos/{pedidoId}/pix")
    public ResponseEntity<PixChargeDto> obterPix(
            @PathVariable UUID pedidoId,
            @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        return ResponseEntity.ok(clienteService.obterPixParaPedido(contratante.getId(), pedidoId));
    }

    @PostMapping("/pedidos/{pedidoId}/avaliacao")
    public ResponseEntity<AvaliacaoResponseDto> avaliarPedido(
            @PathVariable UUID pedidoId,
            @Valid @RequestBody AvaliarPedidoDto dto,
            @AuthenticationPrincipal UserDetails userDetails) {
        var contratante = clienteService.getContratantePorEmail(userDetails.getUsername());
        var usuario = clienteService.getUsuarioPorEmail(userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(clienteService.avaliarPedido(contratante.getId(), usuario.getId(), pedidoId, dto));
    }
}
