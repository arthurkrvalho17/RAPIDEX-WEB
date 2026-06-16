package com.ucb.Rapidex.repository;

import com.ucb.Rapidex.model.ContaResgate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ContaResgateRepository extends JpaRepository<ContaResgate, UUID> {

    Optional<ContaResgate> findByPrestadorId(UUID prestadorId);

    void deleteByPrestadorId(UUID prestadorId);
}
