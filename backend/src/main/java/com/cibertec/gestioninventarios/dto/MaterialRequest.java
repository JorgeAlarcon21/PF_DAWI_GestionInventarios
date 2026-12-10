
package com.cibertec.gestioninventarios.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record MaterialRequest(

        @NotBlank(message = "El nombre es obligatorio")
        @Size(max = 100)
        String nombre,

        @Size(max = 250)
        String descripcion,

        @NotNull(message = "Debe seleccionar una categoría")
        @Positive(message = "La categoría debe ser válida")
        Integer categoriaId

) {
}
