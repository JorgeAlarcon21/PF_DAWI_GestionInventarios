package com.cibertec.gestioninventarios.repository;

import com.cibertec.gestioninventarios.model.Movimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovimientoRepository extends JpaRepository<Movimiento, Integer> {

    @EntityGraph(attributePaths = {"material", "usuario"})
    List<Movimiento> findAllByOrderByFechaDesc();
}