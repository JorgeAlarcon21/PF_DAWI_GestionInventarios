package com.cibertec.gestioninventarios.dto;

import com.cibertec.gestioninventarios.model.TipoMovimiento;
import java.time.LocalDateTime;

public record MovimientoResponse(
        Integer id,
        Integer materialId,
        String materialNombre,
        Integer usuarioId,
        String username,
        TipoMovimiento tipo,
        Integer cantidad,
        LocalDateTime fecha,
        String observacion,
        Integer stockActual
) {}