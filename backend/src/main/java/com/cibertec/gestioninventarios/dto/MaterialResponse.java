
package com.cibertec.gestioninventarios.dto;

public record MaterialResponse(
        Integer id,
        String nombre,
        String descripcion,
        Integer stock,
        Integer categoriaId,
        String categoriaNombre
) {
}
