package com.ucb.Rapidex.repository;

import com.ucb.Rapidex.model.Endereco;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface EnderecoRepository extends JpaRepository<Endereco, UUID> {

    List<Endereco> findByContratanteIdOrderByCriadoEmDesc(UUID contratanteId);

    @Modifying
    @Query("UPDATE Endereco e SET e.principal = false WHERE e.contratanteId = :contratanteId")
    void desmarcarTodosPrincipais(@Param("contratanteId") UUID contratanteId);
}
