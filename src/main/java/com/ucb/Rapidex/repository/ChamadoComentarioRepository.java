package com.ucb.Rapidex.repository;

import com.ucb.Rapidex.model.AutorTipoComentario;
import com.ucb.Rapidex.model.ChamadoComentario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ChamadoComentarioRepository extends JpaRepository<ChamadoComentario, UUID> {

    List<ChamadoComentario> findByChamadoIdOrderByCriadoEmAsc(UUID chamadoId);

    boolean existsByChamadoIdAndAutorTipo(UUID chamadoId, AutorTipoComentario autorTipo);
}
