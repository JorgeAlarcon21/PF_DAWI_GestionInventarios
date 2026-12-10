
package com.cibertec.gestioninventarios.service;

import com.cibertec.gestioninventarios.dto.MaterialRequest;
import com.cibertec.gestioninventarios.dto.MaterialResponse;
import com.cibertec.gestioninventarios.model.Categoria;
import com.cibertec.gestioninventarios.model.Material;
import com.cibertec.gestioninventarios.repository.CategoriaRepository;
import com.cibertec.gestioninventarios.repository.MaterialRepository;

import jakarta.persistence.EntityNotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MaterialService {

    private final MaterialRepository materialRepository;
    private final CategoriaRepository categoriaRepository;

    public MaterialService(
            MaterialRepository materialRepository,
            CategoriaRepository categoriaRepository) {
        this.materialRepository = materialRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Transactional(readOnly = true)
    public List<MaterialResponse> listar() {
        return materialRepository.findAll()
                .stream()
                .map(this::convertirResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MaterialResponse buscarPorId(Integer id) {
        Material material = obtenerMaterial(id);
        return convertirResponse(material);
    }

    public MaterialResponse registrar(MaterialRequest request) {

        Categoria categoria = obtenerCategoria(request.categoriaId());

        Material material = new Material();
        material.setNombre(request.nombre());
        material.setDescripcion(request.descripcion());
        material.setStock(0);
        material.setCategoria(categoria);

        Material guardado = materialRepository.save(material);

        return convertirResponse(guardado);
    }

    public MaterialResponse actualizar(Integer id, MaterialRequest request) {

        Material material = obtenerMaterial(id);
        Categoria categoria = obtenerCategoria(request.categoriaId());

        material.setNombre(request.nombre());
        material.setDescripcion(request.descripcion());
        material.setCategoria(categoria);

        Material actualizado = materialRepository.save(material);

        return convertirResponse(actualizado);
    }

    public void eliminar(Integer id) {
        Material material = obtenerMaterial(id);
        materialRepository.delete(material);
    }

    private Material obtenerMaterial(Integer id) {
        return materialRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "No se encontró el material con ID: " + id
                        )
                );
    }

    private Categoria obtenerCategoria(Integer id) {
        return categoriaRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "No se encontró la categoría con ID: " + id
                        )
                );
    }

    private MaterialResponse convertirResponse(Material material) {
        return new MaterialResponse(
                material.getId(),
                material.getNombre(),
                material.getDescripcion(),
                material.getStock(),
                material.getCategoria().getId(),
                material.getCategoria().getNombre()
        );
    }
}
