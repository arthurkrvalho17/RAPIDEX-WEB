package com.ucb.Rapidex.controller;

import com.ucb.Rapidex.controller.dto.AgendamentoViewDto;
import com.ucb.Rapidex.controller.dto.AlterarSenhaDto;
import com.ucb.Rapidex.controller.dto.AtualizarPerfilPrestadorDto;
import com.ucb.Rapidex.controller.dto.AvaliacaoRecebidaDto;
import com.ucb.Rapidex.controller.dto.PagamentoViewDto;
import com.ucb.Rapidex.controller.dto.PedidoViewDto;
import com.ucb.Rapidex.model.*;
import com.ucb.Rapidex.repository.*;
import com.ucb.Rapidex.service.PrestadorService;
import com.ucb.Rapidex.service.ResgateService;
import com.ucb.Rapidex.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Controller
public class PrestadorPainelController {

    private final UsuarioRepository usuarioRepository;
    private final PrestadorRepository prestadorRepository;
    private final PedidoRepository pedidoRepository;
    private final ContratanteRepository contratanteRepository;
    private final ServicoOferecidoRepository servicoRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final PagamentoRepository pagamentoRepository;
    private final ResgateService resgateService;
    private final UsuarioService usuarioService;
    private final PrestadorService prestadorService;
    private final AvaliacaoRepository avaliacaoRepository;

    public PrestadorPainelController(UsuarioRepository usuarioRepository,
                                     PrestadorRepository prestadorRepository,
                                     PedidoRepository pedidoRepository,
                                     ContratanteRepository contratanteRepository,
                                     ServicoOferecidoRepository servicoRepository,
                                     AgendamentoRepository agendamentoRepository,
                                     PagamentoRepository pagamentoRepository,
                                     ResgateService resgateService,
                                     UsuarioService usuarioService,
                                     PrestadorService prestadorService,
                                     AvaliacaoRepository avaliacaoRepository) {
        this.usuarioRepository = usuarioRepository;
        this.prestadorRepository = prestadorRepository;
        this.pedidoRepository = pedidoRepository;
        this.contratanteRepository = contratanteRepository;
        this.servicoRepository = servicoRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.pagamentoRepository = pagamentoRepository;
        this.resgateService = resgateService;
        this.usuarioService = usuarioService;
        this.prestadorService = prestadorService;
        this.avaliacaoRepository = avaliacaoRepository;
    }

    @GetMapping(value = "/api/prestador/painel-data", produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public Map<String, Object> painelData(@AuthenticationPrincipal UserDetails userDetails) {
        var usuario = usuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));

        var prestador = prestadorRepository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Perfil de prestador não encontrado"));

        var todosPedidos = pedidoRepository.findByPrestadorId(prestador.getId());

        var contratantesMap = contratanteRepository
                .findAllById(todosPedidos.stream().map(Pedido::getContratanteId).distinct().toList())
                .stream().collect(Collectors.toMap(Contratante::getId, Contratante::getNome));

        var servicosMap = servicoRepository
                .findAllById(todosPedidos.stream()
                        .map(Pedido::getServicoId).filter(Objects::nonNull).distinct().toList())
                .stream().collect(Collectors.toMap(ServicoOferecido::getId, ServicoOferecido::getNome));

        Function<Pedido, PedidoViewDto> toPedidoDto = p -> new PedidoViewDto(
                p.getId().toString(),
                contratantesMap.getOrDefault(p.getContratanteId(), "Desconhecido"),
                servicosMap.getOrDefault(p.getServicoId(), "Serviço não especificado"),
                p.getDataSugerida() != null ? p.getDataSugerida().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : null,
                p.getHoraSugerida() != null ? p.getHoraSugerida().format(DateTimeFormatter.ofPattern("HH:mm")) : null,
                p.getStatus().name().toLowerCase()
        );

        var pedidosPendentes = todosPedidos.stream()
                .filter(p -> p.getStatus() == StatusPedido.PENDING)
                .map(toPedidoDto).toList();

        var pedidosResolvidos = todosPedidos.stream()
                .filter(p -> p.getStatus() != StatusPedido.PENDING)
                .map(toPedidoDto).toList();

        var pedidosMap = todosPedidos.stream()
                .collect(Collectors.toMap(Pedido::getId, p -> p));

        var agendamentos = agendamentoRepository
                .findByPedidoIdIn(todosPedidos.stream().map(Pedido::getId).toList())
                .stream()
                .sorted(Comparator.comparing(Agendamento::getData).thenComparing(Agendamento::getHoraInicio))
                .map(a -> {
                    var pedido = pedidosMap.get(a.getPedidoId());
                    var clienteNome = pedido != null ? contratantesMap.getOrDefault(pedido.getContratanteId(), "Desconhecido") : "Desconhecido";
                    var servicoNome = pedido != null && pedido.getServicoId() != null ? servicosMap.getOrDefault(pedido.getServicoId(), "Serviço") : "Serviço";
                    return new AgendamentoViewDto(
                            a.getId().toString(),
                            a.getPedidoId().toString(),
                            clienteNome,
                            servicoNome,
                            a.getData().toString(),
                            a.getData().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")),
                            a.getHoraInicio().format(DateTimeFormatter.ofPattern("HH:mm")),
                            a.getStatus().name().toLowerCase()
                    );
                }).toList();

        var hoje = LocalDate.now();
        var fmtDia = DateTimeFormatter.ofPattern("EEEE, dd 'de' MMMM", new Locale("pt", "BR"));
        var compromissosPorData = agendamentos.stream()
                .filter(a -> !LocalDate.parse(a.data()).isBefore(hoje))
                .limit(10)
                .collect(Collectors.groupingBy(
                        a -> {
                            var d = LocalDate.parse(a.data()).format(fmtDia);
                            return d.substring(0, 1).toUpperCase() + d.substring(1);
                        },
                        LinkedHashMap::new,
                        Collectors.toList()
                ));

        var pedidoIds = todosPedidos.stream().map(Pedido::getId).toList();
        var pagamentos = pagamentoRepository.findByPedidoIdIn(pedidoIds);
        var inicioMes = hoje.withDayOfMonth(1);
        var formatoBR = NumberFormat.getCurrencyInstance(new Locale("pt", "BR"));
        var fmtDataPag = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        var ganhosTotais = pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .map(Pagamento::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var ganhosEsteMes = pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO
                        && p.getPagoEm() != null
                        && !p.getPagoEm().toLocalDate().isBefore(inicioMes))
                .map(Pagamento::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var servicosConcluidos = (int) pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .count();

        var historicosPagamento = pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .sorted(Comparator.comparing(Pagamento::getPagoEm, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(p -> {
                    var pedido = pedidosMap.get(p.getPedidoId());
                    var clienteNome = pedido != null
                            ? contratantesMap.getOrDefault(pedido.getContratanteId(), "Desconhecido") : "Desconhecido";
                    var servicoNome = pedido != null && pedido.getServicoId() != null
                            ? servicosMap.getOrDefault(pedido.getServicoId(), "Serviço") : "Serviço";
                    var dataStr = p.getPagoEm() != null
                            ? p.getPagoEm().toLocalDate().format(fmtDataPag) : "—";
                    return new PagamentoViewDto(clienteNome, servicoNome, formatoBR.format(p.getValor()), dataStr);
                }).toList();

        boolean isAmbos = usuario.getTipoUsuario() == TipoUsuario.AMBOS;
        var saldoDisponivel = resgateService.calcularSaldoDisponivel(prestador.getId());

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("prestador", prestador);
        data.put("usuarioEmail", usuario.getEmail());
        data.put("isAmbos", isAmbos);
        data.put("pedidosPendentes", pedidosPendentes);
        data.put("pedidosResolvidos", pedidosResolvidos);
        data.put("agendamentos", agendamentos);
        data.put("compromissosPorData", compromissosPorData);
        data.put("ganhosEsteMes", formatoBR.format(ganhosEsteMes));
        data.put("ganhosTotais", formatoBR.format(ganhosTotais));
        data.put("servicosConcluidos", servicosConcluidos);
        data.put("historicosPagamento", historicosPagamento);
        data.put("saldoDisponivel", formatoBR.format(saldoDisponivel));
        return data;
    }

    @GetMapping(value = "/api/prestador/painel/stats", produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public Map<String, Object> stats(@AuthenticationPrincipal UserDetails userDetails) {
        var usuario = usuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
        var prestador = prestadorRepository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Perfil de prestador não encontrado"));

        var pedidoIds = pedidoRepository.findByPrestadorId(prestador.getId())
                .stream().map(Pedido::getId).toList();

        var pagamentos = pagamentoRepository.findByPedidoIdIn(pedidoIds);
        var inicioMes = LocalDate.now().withDayOfMonth(1);
        var fmt = NumberFormat.getCurrencyInstance(new Locale("pt", "BR"));

        var ganhosTotais = pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .map(Pagamento::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var ganhosEsteMes = pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO
                        && p.getPagoEm() != null
                        && !p.getPagoEm().toLocalDate().isBefore(inicioMes))
                .map(Pagamento::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var servicosConcluidos = (int) pagamentos.stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .count();

        var pendentes = (int) pedidoRepository.findByPrestadorId(prestador.getId()).stream()
                .filter(p -> p.getStatus() == StatusPedido.PENDING)
                .count();

        var saldoDisponivel = resgateService.calcularSaldoDisponivel(prestador.getId());

        return Map.of(
                "ganhosEsteMes", fmt.format(ganhosEsteMes),
                "ganhosTotais", fmt.format(ganhosTotais),
                "servicosConcluidos", servicosConcluidos,
                "pedidosPendentes", pendentes,
                "saldoDisponivel", fmt.format(saldoDisponivel)
        );
    }

    @PostMapping("/api/prestador/senha")
    @ResponseBody
    public ResponseEntity<Void> alterarSenha(@Valid @RequestBody AlterarSenhaDto dto,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        usuarioService.alterarSenha(userDetails.getUsername(), dto);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/api/prestador/perfil")
    @ResponseBody
    public ResponseEntity<Void> atualizarPerfil(@Valid @RequestBody AtualizarPerfilPrestadorDto dto,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        prestadorService.atualizarPerfil(userDetails.getUsername(), dto);
        return ResponseEntity.ok().build();
    }

    @PostMapping(value = "/api/prestador/perfil/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseBody
    public ResponseEntity<Map<String, String>> uploadFoto(@RequestParam("file") MultipartFile file,
                                                           @AuthenticationPrincipal UserDetails userDetails) throws IOException {
        var prestador = prestadorService.obterPorEmail(userDetails.getUsername());
        String url = prestadorService.uploadFoto(prestador.getId(), file);
        return ResponseEntity.ok(Map.of("fotoUrl", url));
    }

    @GetMapping(value = "/api/prestador/avaliacoes", produces = MediaType.APPLICATION_JSON_VALUE)
    @ResponseBody
    public List<AvaliacaoRecebidaDto> avaliacoes(@AuthenticationPrincipal UserDetails userDetails) {
        var usuario = usuarioRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
        var prestador = prestadorRepository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Perfil de prestador não encontrado"));

        var pedidos = pedidoRepository.findByPrestadorId(prestador.getId());
        var pedidosMap = pedidos.stream().collect(Collectors.toMap(Pedido::getId, p -> p));
        var pedidoIds = pedidos.stream().map(Pedido::getId).toList();

        var contratantesMap = contratanteRepository
                .findAllById(pedidos.stream().map(Pedido::getContratanteId).distinct().toList())
                .stream().collect(Collectors.toMap(Contratante::getId, Contratante::getNome));
        var servicosMap = servicoRepository
                .findAllById(pedidos.stream().map(Pedido::getServicoId).filter(Objects::nonNull).distinct().toList())
                .stream().collect(Collectors.toMap(ServicoOferecido::getId, ServicoOferecido::getNome));

        var fmtData = DateTimeFormatter.ofPattern("dd/MM/yyyy");

        return avaliacaoRepository.findByPedidoIdIn(pedidoIds).stream()
                .sorted(Comparator.comparing(Avaliacao::getCriadoEm).reversed())
                .map(a -> {
                    var pedido = pedidosMap.get(a.getPedidoId());
                    var nomeContratante = pedido != null
                            ? contratantesMap.getOrDefault(pedido.getContratanteId(), "Desconhecido") : "Desconhecido";
                    var servicoNome = pedido != null && pedido.getServicoId() != null
                            ? servicosMap.getOrDefault(pedido.getServicoId(), "Serviço") : "Serviço";
                    return new AvaliacaoRecebidaDto(nomeContratante, servicoNome, a.getNota(), a.getComentario(),
                            a.getCriadoEm().format(fmtData));
                }).toList();
    }
}
