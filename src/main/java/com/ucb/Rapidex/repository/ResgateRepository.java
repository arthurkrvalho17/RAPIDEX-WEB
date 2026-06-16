package com.ucb.Rapidex.repository;

import com.ucb.Rapidex.model.Resgate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ResgateRepository extends JpaRepository<Resgate, UUID> {

    List<Resgate> findByPrestadorIdOrderByCriadoEmDesc(UUID prestadorId);
}
