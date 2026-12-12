package com.cibertec.gestioninventarios.dto;

import com.cibertec.gestioninventarios.model.TipoMovimiento;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record MovimientoRequest(
        @NotNull(message = "El materialId es obligatorio")
        Integer materialId,

        @NotNull(message = "El tipo es obligatorio")
        TipoMovimiento tipo,

        @NotNull(message = "La cantidad es obligatoria")
        @Min(value = 1, message = "La cantidad debe ser mayor a 0")
        Integer cantidad,

        String observacion
) {}