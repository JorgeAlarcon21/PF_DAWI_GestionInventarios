
package com.cibertec.gestioninventarios.service;

import com.cibertec.gestioninventarios.dto.CategoriaRequest;
import com.cibertec.gestioninventarios.dto.CategoriaResponse;
import com.cibertec.gestioninventarios.model.Categoria;
import com.cibertec.gestioninventarios.repository.CategoriaRepository;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    public CategoriaService(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar() {
        return categoriaRepository.findAll()
                .stream()
                .map(categoria -> new CategoriaResponse(
                        categoria.getId(),
                        categoria.getNombre()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse buscarPorId(Integer id) {
        Categoria categoria = obtenerCategoria(id);

        return new CategoriaResponse(
                categoria.getId(),
                categoria.getNombre()
        );
    }

    public CategoriaResponse registrar(CategoriaRequest request) {
        Categoria categoria = new Categoria();
        categoria.setNombre(request.nombre());

        Categoria guardada = categoriaRepository.save(categoria);

        return new CategoriaResponse(
                guardada.getId(),
                guardada.getNombre()
        );
    }

    public CategoriaResponse actualizar(Integer id, CategoriaRequest request) {
        Categoria categoria = obtenerCategoria(id);
        categoria.setNombre(request.nombre());

        Categoria actualizada = categoriaRepository.save(categoria);

        return new CategoriaResponse(
                actualizada.getId(),
                actualizada.getNombre()
        );
    }

    public void eliminar(Integer id) {
        Categoria categoria = obtenerCategoria(id);
        categoriaRepository.delete(categoria);
    }

    private Categoria obtenerCategoria(Integer id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "No se encontró la categoría con ID: " + id
                        )
                );
    }
}
