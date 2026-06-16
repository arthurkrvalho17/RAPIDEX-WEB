package com.ucb.Rapidex.model;

import jakarta.persistence.*;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "conta_resgate")
public class ContaResgate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "prestador_id", nullable = false, unique = true)
    private UUID prestadorId;

    @Column(name = "tipo_chave", nullable = false)
    private TipoChavePix tipoChave;

    @Column(name = "chave_pix", nullable = false, length = 140)
    private String chavePix;

    @Column(name = "nome_titular", nullable = false, length = 150)
    private String nomeTitular;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getPrestadorId() {
        return prestadorId;
    }

    public void setPrestadorId(UUID prestadorId) {
        this.prestadorId = prestadorId;
    }

    public TipoChavePix getTipoChave() {
        return tipoChave;
    }

    public void setTipoChave(TipoChavePix tipoChave) {
        this.tipoChave = tipoChave;
    }

    public String getChavePix() {
        return chavePix;
    }

    public void setChavePix(String chavePix) {
        this.chavePix = chavePix;
    }

    public String getNomeTitular() {
        return nomeTitular;
    }

    public void setNomeTitular(String nomeTitular) {
        this.nomeTitular = nomeTitular;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }

    public void setCriadoEm(OffsetDateTime criadoEm) {
        this.criadoEm = criadoEm;
    }

    public OffsetDateTime getAtualizadoEm() {
        return atualizadoEm;
    }

    public void setAtualizadoEm(OffsetDateTime atualizadoEm) {
        this.atualizadoEm = atualizadoEm;
    }
}
