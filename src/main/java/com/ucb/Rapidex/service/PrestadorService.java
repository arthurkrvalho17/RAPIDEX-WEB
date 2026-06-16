package com.ucb.Rapidex.service;

import com.ucb.Rapidex.controller.dto.AtualizarPerfilPrestadorDto;
import com.ucb.Rapidex.model.Prestador;
import com.ucb.Rapidex.repository.PrestadorRepository;
import com.ucb.Rapidex.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.OffsetDateTime;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class PrestadorService {

    private final PrestadorRepository repository;
    private final UsuarioRepository usuarioRepository;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public PrestadorService(PrestadorRepository repository, UsuarioRepository usuarioRepository) {
        this.repository = repository;
        this.usuarioRepository = usuarioRepository;
    }

    public Prestador salvar(Prestador prestador) {
        return repository.save(prestador);
    }

    public Prestador obterPorId(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Prestador não encontrado: " + id));
    }

    public Prestador obterPorUsuarioId(UUID usuarioId) {
        return repository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new NoSuchElementException("Prestador não encontrado para o usuário: " + usuarioId));
    }

    public Prestador obterPorEmail(String email) {
        var usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));
        return obterPorUsuarioId(usuario.getId());
    }

    @Transactional
    public void atualizarPerfil(String email, AtualizarPerfilPrestadorDto dto) {
        var usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("Usuário não encontrado"));

        if (!email.equals(dto.email()) && usuarioRepository.findByEmail(dto.email()).isPresent()) {
            throw new IllegalArgumentException("E-mail já cadastrado");
        }

        usuario.setEmail(dto.email());
        usuario.setAtualizado_em(OffsetDateTime.now());
        usuarioRepository.save(usuario);

        var prestador = repository.findByUsuarioId(usuario.getId())
                .orElseThrow(() -> new NoSuchElementException("Prestador não encontrado para o usuário: " + usuario.getId()));
        prestador.setNome(dto.nome());
        prestador.setTelefone(dto.telefone());
        repository.save(prestador);
    }

    @Transactional
    public String uploadFoto(UUID prestadorId, MultipartFile file) throws IOException {
        String ext = FotoUploadUtil.validarEDeterminarExtensao(file);
        String filename = "prestador_" + prestadorId + "_" + System.currentTimeMillis() + ext;

        Path dir = Paths.get(uploadDir, "fotos");
        Files.createDirectories(dir);
        Files.write(dir.resolve(filename), file.getBytes());

        String fotoUrl = "/uploads/fotos/" + filename;
        var prestador = obterPorId(prestadorId);
        prestador.setFotoUrl(fotoUrl);
        repository.save(prestador);
        return fotoUrl;
    }
}
