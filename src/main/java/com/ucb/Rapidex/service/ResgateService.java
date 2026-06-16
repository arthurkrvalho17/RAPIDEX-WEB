package com.ucb.Rapidex.service;

import com.ucb.Rapidex.controller.dto.ContaResgateRequestDto;
import com.ucb.Rapidex.model.*;
import com.ucb.Rapidex.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class ResgateService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private final UsuarioRepository usuarioRepository;
    private final PrestadorRepository prestadorRepository;
    private final ContaResgateRepository contaResgateRepository;
    private final ResgateRepository resgateRepository;
    private final PedidoRepository pedidoRepository;
    private final PagamentoRepository pagamentoRepository;

    public ResgateService(UsuarioRepository usuarioRepository,
                          PrestadorRepository prestadorRepository,
                          ContaResgateRepository contaResgateRepository,
                          ResgateRepository resgateRepository,
                          PedidoRepository pedidoRepository,
                          PagamentoRepository pagamentoRepository) {
        this.usuarioRepository = usuarioRepository;
        this.prestadorRepository = prestadorRepository;
        this.contaResgateRepository = contaResgateRepository;
        this.resgateRepository = resgateRepository;
        this.pedidoRepository = pedidoRepository;
        this.pagamentoRepository = pagamentoRepository;
    }

    public Prestador getPrestadorPorEmail(String email) {
        var usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
        return prestadorRepository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Perfil de prestador não encontrado"));
    }

    public Optional<ContaResgate> getContaResgate(UUID prestadorId) {
        return contaResgateRepository.findByPrestadorId(prestadorId);
    }

    @Transactional
    public ContaResgate salvarContaResgate(UUID prestadorId, ContaResgateRequestDto dto) {
        TipoChavePix tipo;
        try {
            tipo = TipoChavePix.valueOf(dto.tipoChave().toUpperCase());
        } catch (Exception e) {
            throw new IllegalArgumentException("Tipo de chave PIX inválido.");
        }
        if (dto.nomeTitular() == null || dto.nomeTitular().isBlank()) {
            throw new IllegalArgumentException("Informe o nome do titular da conta.");
        }
        String chave = validarChavePix(tipo, dto.chavePix());

        var conta = contaResgateRepository.findByPrestadorId(prestadorId).orElseGet(() -> {
            var c = new ContaResgate();
            c.setPrestadorId(prestadorId);
            c.setCriadoEm(OffsetDateTime.now());
            return c;
        });
        conta.setTipoChave(tipo);
        conta.setChavePix(chave);
        conta.setNomeTitular(dto.nomeTitular().trim());
        conta.setAtualizadoEm(OffsetDateTime.now());
        return contaResgateRepository.save(conta);
    }

    @Transactional
    public void removerContaResgate(UUID prestadorId) {
        contaResgateRepository.deleteByPrestadorId(prestadorId);
    }

    public BigDecimal calcularSaldoDisponivel(UUID prestadorId) {
        var pedidoIds = pedidoRepository.findByPrestadorId(prestadorId).stream()
                .map(Pedido::getId).toList();

        var ganhos = pagamentoRepository.findByPedidoIdIn(pedidoIds).stream()
                .filter(p -> p.getStatus() == StatusPagamento.PAGO)
                .map(Pagamento::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        var resgatado = resgateRepository.findByPrestadorIdOrderByCriadoEmDesc(prestadorId).stream()
                .map(Resgate::getValor)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return ganhos.subtract(resgatado);
    }

    public List<Resgate> listarResgates(UUID prestadorId) {
        return resgateRepository.findByPrestadorIdOrderByCriadoEmDesc(prestadorId);
    }

    @Transactional
    public Resgate solicitarResgate(UUID prestadorId, BigDecimal valor) {
        if (valor == null || valor.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Informe um valor de resgate válido.");
        }
        var conta = contaResgateRepository.findByPrestadorId(prestadorId)
                .orElseThrow(() -> new IllegalStateException("Cadastre uma conta para resgate antes de solicitar."));

        var saldoDisponivel = calcularSaldoDisponivel(prestadorId);
        if (valor.compareTo(saldoDisponivel) > 0) {
            throw new IllegalStateException("Saldo insuficiente para este resgate.");
        }

        var resgate = new Resgate();
        resgate.setPrestadorId(prestadorId);
        resgate.setValor(valor);
        resgate.setTipoChave(conta.getTipoChave());
        resgate.setChavePix(conta.getChavePix());
        resgate.setNomeTitular(conta.getNomeTitular());
        resgate.setCriadoEm(OffsetDateTime.now());
        return resgateRepository.save(resgate);
    }

    private String validarChavePix(TipoChavePix tipo, String chave) {
        if (chave == null || chave.isBlank()) {
            throw new IllegalArgumentException("Informe a chave PIX.");
        }
        String valor = chave.trim();
        switch (tipo) {
            case CPF -> {
                if (!valor.replaceAll("\\D", "").matches("\\d{11}")) {
                    throw new IllegalArgumentException("CPF inválido. Informe 11 dígitos.");
                }
            }
            case CNPJ -> {
                if (!valor.replaceAll("\\D", "").matches("\\d{14}")) {
                    throw new IllegalArgumentException("CNPJ inválido. Informe 14 dígitos.");
                }
            }
            case TELEFONE -> {
                var digitos = valor.replaceAll("\\D", "");
                if (digitos.length() < 10 || digitos.length() > 13) {
                    throw new IllegalArgumentException("Telefone inválido.");
                }
            }
            case EMAIL -> {
                if (!EMAIL_PATTERN.matcher(valor).matches()) {
                    throw new IllegalArgumentException("E-mail inválido.");
                }
            }
            case ALEATORIA -> {
                if (valor.length() < 32) {
                    throw new IllegalArgumentException("Chave aleatória inválida.");
                }
            }
        }
        return valor;
    }
}
