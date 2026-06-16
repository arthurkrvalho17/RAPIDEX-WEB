package com.ucb.Rapidex.model;

import com.ucb.Rapidex.model.converter.AutorTipoComentarioConverter;
import jakarta.persistence.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "chamado_comentario")
public class ChamadoComentario {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "chamado_id", nullable = false)
    private UUID chamadoId;

    @Column(name = "autor_tipo", nullable = false, columnDefinition = "autor_tipo_comentario")
    @Convert(converter = AutorTipoComentarioConverter.class)
    private AutorTipoComentario autorTipo;

    @Column(name = "autor_id", nullable = false)
    private UUID autorId;

    @Column(name = "autor_nome", nullable = false, length = 150)
    private String autorNome;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String mensagem;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getChamadoId() { return chamadoId; }
    public void setChamadoId(UUID chamadoId) { this.chamadoId = chamadoId; }
    public AutorTipoComentario getAutorTipo() { return autorTipo; }
    public void setAutorTipo(AutorTipoComentario autorTipo) { this.autorTipo = autorTipo; }
    public UUID getAutorId() { return autorId; }
    public void setAutorId(UUID autorId) { this.autorId = autorId; }
    public String getAutorNome() { return autorNome; }
    public void setAutorNome(String autorNome) { this.autorNome = autorNome; }
    public String getMensagem() { return mensagem; }
    public void setMensagem(String mensagem) { this.mensagem = mensagem; }
    public OffsetDateTime getCriadoEm() { return criadoEm; }
    public void setCriadoEm(OffsetDateTime criadoEm) { this.criadoEm = criadoEm; }
}
