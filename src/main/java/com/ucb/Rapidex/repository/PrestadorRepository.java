package com.ucb.Rapidex.repository;

import com.ucb.Rapidex.model.AreaAtuacao;
import com.ucb.Rapidex.model.Prestador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PrestadorRepository extends JpaRepository<Prestador, UUID> {

    Optional<Prestador> findByUsuarioId(UUID usuarioId);

    List<Prestador> findAllByOrderByAvaliacaoMediaDesc();

    @Query("SELECT DISTINCT p FROM Prestador p JOIN p.areasAtuacao a WHERE a = :area ORDER BY p.avaliacaoMedia DESC")
    List<Prestador> findByAreaOrderByAvaliacaoMedia(@Param("area") AreaAtuacao area);
}
