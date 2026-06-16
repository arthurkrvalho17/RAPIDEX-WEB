package com.ucb.Rapidex.service;

import com.ucb.Rapidex.controller.dto.*;
import com.ucb.Rapidex.model.*;
import com.ucb.Rapidex.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ClienteService {

    private static final DateTimeFormatter FMT_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter FMT_HORA = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter FMT_CRIADO = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final UsuarioRepository usuarioRepository;
    private final ContratanteRepository contratanteRepository;
    private final PrestadorRepository prestadorRepository;
    private final ServicoOferecidoRepository servicoRepository;
    private final PedidoRepository pedidoRepository;
    private final EnderecoRepository enderecoRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final PagamentoRepository pagamentoRepository;
    private final PagamentoService pagamentoService;
    private final ChamadoService chamadoService;
    private final AvaliacaoRepository avaliacaoRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public ClienteService(UsuarioRepository usuarioRepository,
                          ContratanteRepository contratanteRepository,
                          PrestadorRepository prestadorRepository,
                          ServicoOferecidoRepository servicoRepository,
                          PedidoRepository pedidoRepository,
                          EnderecoRepository enderecoRepository,
                          AgendamentoRepository agendamentoRepository,
                          PagamentoRepository pagamentoRepository,
                          PagamentoService pagamentoService,
                          ChamadoService chamadoService,
                          AvaliacaoRepository avaliacaoRepository,
                          PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.contratanteRepository = contratanteRepository;
        this.prestadorRepository = prestadorRepository;
        this.servicoRepository = servicoRepository;
        this.pedidoRepository = pedidoRepository;
        this.enderecoRepository = enderecoRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.pagamentoRepository = pagamentoRepository;
        this.pagamentoService = pagamentoService;
        this.chamadoService = chamadoService;
        this.avaliacaoRepository = avaliacaoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Contratante getContratantePorEmail(String email) {
        var usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
        return contratanteRepository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Perfil de cliente não encontrado"));
    }

    public Usuario getUsuarioPorEmail(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
    }

    public List<Endereco> getEnderecos(UUID contratanteId) {
        return enderecoRepository.findByContratanteIdOrderByCriadoEmDesc(contratanteId);
    }

    @Transactional
    public Endereco adicionarEndereco(UUID contratanteId, EnderecoRequestDto dto) {
        if (dto.principal()) {
            enderecoRepository.desmarcarTodosPrincipais(contratanteId);
        }
        var endereco = new Endereco();
        endereco.setContratanteId(contratanteId);
        endereco.setLogradouro(dto.logradouro());
        endereco.setNumero(dto.numero());
        endereco.setComplemento(dto.complemento());
        endereco.setBairro(dto.bairro());
        endereco.setCidade(dto.cidade());
        endereco.setUf(dto.uf());
        endereco.setCep(dto.cep());
        endereco.setPrincipal(dto.principal());
        endereco.setCriadoEm(OffsetDateTime.now());
        return enderecoRepository.save(endereco);
    }

    @Transactional
    public void removerEndereco(UUID enderecoId, UUID contratanteId) {
        var endereco = enderecoRepository.findById(enderecoId)
                .orElseThrow(() -> new NoSuchElementException("Endereço não encontrado"));
        if (!endereco.getContratanteId().equals(contratanteId)) {
            throw new IllegalArgumentException("Acesso negado a este endereço");
        }
        enderecoRepository.delete(endereco);
    }

    @Transactional
    public void definirPrincipal(UUID enderecoId, UUID contratanteId) {
        var endereco = enderecoRepository.findById(enderecoId)
                .orElseThrow(() -> new NoSuchElementException("Endereço não encontrado"));
        if (!endereco.getContratanteId().equals(contratanteId)) {
            throw new IllegalArgumentException("Acesso negado a este endereço");
        }
        enderecoRepository.desmarcarTodosPrincipais(contratanteId);
        endereco.setPrincipal(true);
        enderecoRepository.save(endereco);
    }

    public List<PedidoClienteViewDto> getPedidos(UUID contratanteId) {
        var pedidos = pedidoRepository.findByContratanteId(contratanteId);

        var prestadoresMap = prestadorRepository
                .findAllById(pedidos.stream().map(Pedido::getPrestadorId).distinct().toList())
                .stream().collect(Collectors.toMap(Prestador::getId, Prestador::getNome));

        var servicosMap = servicoRepository
                .findAllById(pedidos.stream()
                        .map(Pedido::getServicoId).filter(Objects::nonNull).distinct().toList())
                .stream().collect(Collectors.toMap(ServicoOferecido::getId, s -> s));

        var pedidoIds = pedidos.stream().map(Pedido::getId).toList();
        var pagamentosMap = pagamentoRepository.findByPedidoIdIn(pedidoIds).stream()
                .collect(Collectors.toMap(Pagamento::getPedidoId, p -> p));
        var avaliacoesMap = avaliacaoRepository.findByPedidoIdIn(pedidoIds).stream()
                .collect(Collectors.toMap(Avaliacao::getPedidoId, Avaliacao::getNota));

        return pedidos.stream()
                .sorted(Comparator.comparing(Pedido::getCriadoEm).reversed())
                .map(p -> {
                    var servico = p.getServicoId() != null ? servicosMap.get(p.getServicoId()) : null;
                    var pagamento = pagamentosMap.get(p.getId());
                    return new PedidoClienteViewDto(
                            p.getId().toString(),
                            prestadoresMap.getOrDefault(p.getPrestadorId(), "Desconhecido"),
                            servico != null ? servico.getNome() : "Serviço não especificado",
                            p.getDataSugerida() != null ? p.getDataSugerida().format(FMT_DATA) : null,
                            p.getHoraSugerida() != null ? p.getHoraSugerida().format(FMT_HORA) : null,
                            p.getStatus().name().toLowerCase(),
                            p.getCriadoEm().format(FMT_CRIADO),
                            pagamento != null ? pagamento.getStatus().name().toLowerCase() : null,
                            pagamento != null ? pagamento.getValor()
                                    : (servico != null ? servico.getPrecoBase() : null),
                            avaliacoesMap.get(p.getId())
                    );
                }).toList();
    }

    @Transactional
    public AvaliacaoResponseDto avaliarPedido(UUID contratanteId, UUID usuarioId, UUID pedidoId, AvaliarPedidoDto dto) {
        var pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NoSuchElementException("Pedido não encontrado"));
        if (!pedido.getContratanteId().equals(contratanteId)) {
            throw new IllegalArgumentException("Acesso negado a este pedido");
        }
        if (pedido.getStatus() != StatusPedido.COMPLETED) {
            throw new IllegalStateException("Só é possível avaliar pedidos concluídos");
        }
        if (avaliacaoRepository.findByPedidoId(pedidoId).isPresent()) {
            throw new IllegalStateException("Este pedido já foi avaliado");
        }

        var avaliacao = new Avaliacao();
        avaliacao.setPedidoId(pedidoId);
        avaliacao.setAvaliadorId(usuarioId);
        avaliacao.setNota(dto.nota());
        avaliacao.setComentario(dto.comentario());
        avaliacao.setCriadoEm(OffsetDateTime.now());
        avaliacao = avaliacaoRepository.save(avaliacao);

        return new AvaliacaoResponseDto(avaliacao.getId(), avaliacao.getPedidoId(), avaliacao.getAvaliadorId(),
                avaliacao.getNota(), avaliacao.getComentario(), avaliacao.getCriadoEm());
    }

    @Transactional
    public PixChargeDto gerarPixParaPedido(UUID contratanteId, UUID pedidoId, BigDecimal valorOverride) {
        var pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NoSuchElementException("Pedido não encontrado"));
        if (!pedido.getContratanteId().equals(contratanteId)) {
            throw new IllegalArgumentException("Acesso negado a este pedido");
        }
        if (pedido.getStatus() == StatusPedido.REFUSED || pedido.getStatus() == StatusPedido.CANCELLED) {
            throw new IllegalStateException("Não é possível gerar PIX para um pedido recusado ou cancelado");
        }

        BigDecimal valor = valorOverride;
        if (valor == null && pedido.getServicoId() != null) {
            valor = servicoRepository.findById(pedido.getServicoId())
                    .map(ServicoOferecido::getPrecoBase).orElse(null);
        }
        if (valor == null) {
            throw new IllegalArgumentException("Informe o valor para o pagamento PIX");
        }

        return pagamentoService.gerarPix(pedidoId, valor, null);
    }

    public PixChargeDto obterPixParaPedido(UUID contratanteId, UUID pedidoId) {
        var pedido = pedidoRepository.findById(pedidoId)
                .orElseThrow(() -> new NoSuchElementException("Pedido não encontrado"));
        if (!pedido.getContratanteId().equals(contratanteId)) {
            throw new IllegalArgumentException("Acesso negado a este pedido");
        }
        return pagamentoService.obterPixPorPedido(pedidoId);
    }

    public List<PrestadorCardDto> buscarPrestadores(String area, String cidade, UUID usuarioId) {
        List<Prestador> prestadores;
        if (area != null && !area.isBlank()) {
            AreaAtuacao areaEnum = AreaAtuacao.fromDbValue(area);
            prestadores = prestadorRepository.findByAreaOrderByAvaliacaoMedia(areaEnum);
        } else {
            prestadores = prestadorRepository.findAllByOrderByAvaliacaoMediaDesc();
        }

        prestadores = prestadores.stream()
                .filter(p -> !p.getUsuarioId().equals(usuarioId))
                .toList();

        if (cidade != null && !cidade.isBlank()) {
            String cidadeLower = cidade.toLowerCase();
            prestadores = prestadores.stream()
                    .filter(p -> p.getCidade() != null && p.getCidade().toLowerCase().contains(cidadeLower))
                    .toList();
        }

        return prestadores.stream().map(p -> {
            var servicos = servicoRepository.findByPrestadorId(p.getId()).stream()
                    .map(s -> new PrestadorCardDto.ServicoItemDto(s.getId(), s.getNome(), s.getPrecoBase(), s.getUnidadePreco()))
                    .toList();
            var areas = p.getAreasAtuacao().stream().map(AreaAtuacao::getDbValue).sorted().toList();
            return new PrestadorCardDto(p.getId(), p.getNome(), p.getCidade(), p.getUf(),
                    p.getAvaliacaoMedia(), p.getTotalAvaliacoes(), areas, servicos, p.getFotoUrl());
        }).toList();
    }

    @Transactional
    public void criarPedido(UUID contratanteId, NovoPedidoDto dto) {
        var prestador = prestadorRepository.findById(dto.prestadorId())
                .orElseThrow(() -> new NoSuchElementException("Prestador não encontrado"));
        var agora = OffsetDateTime.now();
        var pedido = new Pedido();
        pedido.setPrestadorId(prestador.getId());
        pedido.setContratanteId(contratanteId);
        pedido.setServicoId(dto.servicoId());
        pedido.setStatus(StatusPedido.PENDING);
        pedido.setDataSugerida(dto.dataSugerida());
        pedido.setHoraSugerida(dto.horaSugerida());
        pedido.setDescricao(dto.descricao());
        pedido.setCriadoEm(agora);
        pedido.setAtualizadoEm(agora);
        pedidoRepository.save(pedido);
    }

    @Transactional
    public void atualizarPerfil(String email, AtualizarPerfilClienteDto dto) {
        var usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));

        if (!email.equals(dto.email()) && usuarioRepository.findByEmail(dto.email()).isPresent()) {
            throw new IllegalArgumentException("E-mail já cadastrado");
        }

        usuario.setEmail(dto.email());
        usuario.setAtualizado_em(OffsetDateTime.now());
        usuarioRepository.save(usuario);

        var contratante = contratanteRepository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Perfil de cliente não encontrado"));
        contratante.setNome(dto.nome());
        contratante.setTelefone(dto.telefone());
        contratanteRepository.save(contratante);
    }

    @Transactional
    public String uploadFoto(UUID contratanteId, MultipartFile file) throws IOException {
        String ext = FotoUploadUtil.validarEDeterminarExtensao(file);
        String filename = "contratante_" + contratanteId + "_" + System.currentTimeMillis() + ext;

        Path dir = Paths.get(uploadDir, "fotos");
        Files.createDirectories(dir);
        Files.write(dir.resolve(filename), file.getBytes());

        String fotoUrl = "/uploads/fotos/" + filename;
        var contratante = contratanteRepository.findById(contratanteId)
                .orElseThrow(() -> new NoSuchElementException("Contratante não encontrado"));
        contratante.setFotoUrl(fotoUrl);
        contratanteRepository.save(contratante);
        return fotoUrl;
    }

    @Transactional
    public void alterarSenha(String email, AlterarSenhaDto dto) {
        var usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
        if (!passwordEncoder.matches(dto.senhaAtual(), usuario.getSenha_hash())) {
            throw new IllegalArgumentException("Senha atual incorreta");
        }
        usuario.setSenha_hash(passwordEncoder.encode(dto.novaSenha()));
        usuario.setAtualizado_em(OffsetDateTime.now());
        usuarioRepository.save(usuario);
    }

    public List<ChamadoResponseDto> getMeusChamados(UUID usuarioId) {
        return chamadoService.listarPorUsuario(usuarioId);
    }

    @Transactional
    public ChamadoResponseDto criarChamado(UUID usuarioId, ChamadoRequestDto dto) {
        return chamadoService.criar(usuarioId, dto);
    }

    public List<ChamadoComentarioResponseDto> listarComentariosChamado(UUID usuarioId, UUID chamadoId) {
        return chamadoService.listarComentariosDoUsuario(chamadoId, usuarioId);
    }

    @Transactional
    public ChamadoComentarioResponseDto comentarChamado(UUID usuarioId, UUID chamadoId, ChamadoComentarioRequestDto dto) {
        return chamadoService.comentarComoUsuario(chamadoId, usuarioId, dto.mensagem());
    }

    public List<ReagendamentoPendenteDto> getReagendamentosPendentes(UUID contratanteId) {
        var pedidos = pedidoRepository.findByContratanteId(contratanteId);
        if (pedidos.isEmpty()) return List.of();

        var pedidoIds = pedidos.stream().map(Pedido::getId).toList();
        var agendamentosPendentes = agendamentoRepository.findByPedidoIdIn(pedidoIds).stream()
                .filter(a -> a.getStatus() == StatusAgendamento.REAGENDADO && a.getDataReagendada() != null && a.getHoraReagendada() != null)
                .toList();

        if (agendamentosPendentes.isEmpty()) return List.of();

        var pedidosMap = pedidos.stream().collect(Collectors.toMap(Pedido::getId, p -> p));
        var prestadoresMap = prestadorRepository
                .findAllById(pedidos.stream().map(Pedido::getPrestadorId).distinct().toList())
                .stream().collect(Collectors.toMap(Prestador::getId, Prestador::getNome));
        var servicosMap = servicoRepository
                .findAllById(pedidos.stream().map(Pedido::getServicoId).filter(Objects::nonNull).distinct().toList())
                .stream().collect(Collectors.toMap(ServicoOferecido::getId, ServicoOferecido::getNome));

        return agendamentosPendentes.stream().map(a -> {
            var pedido = pedidosMap.get(a.getPedidoId());
            var prestadorNome = pedido != null
                    ? prestadoresMap.getOrDefault(pedido.getPrestadorId(), "Desconhecido") : "Desconhecido";
            var servicoNome = pedido != null && pedido.getServicoId() != null
                    ? servicosMap.getOrDefault(pedido.getServicoId(), "Serviço") : "Serviço";
            return new ReagendamentoPendenteDto(
                    a.getId().toString(),
                    a.getPedidoId().toString(),
                    prestadorNome,
                    servicoNome,
                    a.getData().format(FMT_DATA),
                    a.getHoraInicio().format(FMT_HORA),
                    a.getDataReagendada().format(FMT_DATA),
                    a.getHoraReagendada().format(FMT_HORA)
            );
        }).toList();
    }
}
