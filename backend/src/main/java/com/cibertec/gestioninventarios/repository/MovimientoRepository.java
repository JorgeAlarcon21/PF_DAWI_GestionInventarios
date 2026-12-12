package com.cibertec.gestioninventarios.repository;

import com.cibertec.gestioninventarios.model.Movimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MovimientoRepository extends JpaRepository<Movimiento, Integer> {
    // Método para listar el historial (más reciente primero)
    List<Movimiento> findAllByOrderByFechaDesc();
}