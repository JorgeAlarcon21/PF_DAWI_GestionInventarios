
package com.cibertec.gestioninventarios.controller;

import com.cibertec.gestioninventarios.dto.MaterialRequest;
import com.cibertec.gestioninventarios.dto.MaterialResponse;
import com.cibertec.gestioninventarios.service.MaterialService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/materiales")
public class MaterialController {

    private final MaterialService materialService;

    public MaterialController(MaterialService materialService) {
        this.materialService = materialService;
    }

    @GetMapping
    public ResponseEntity<List<MaterialResponse>> listar() {
        return ResponseEntity.ok(materialService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MaterialResponse> buscarPorId(
            @PathVariable Integer id) {
        return ResponseEntity.ok(materialService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<MaterialResponse> registrar(
            @Valid @RequestBody MaterialRequest request) {

        MaterialResponse respuesta = materialService.registrar(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MaterialResponse> actualizar(
            @PathVariable Integer id,
            @Valid @RequestBody MaterialRequest request) {

        return ResponseEntity.ok(
                materialService.actualizar(id, request)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {

        materialService.eliminar(id);

        return ResponseEntity.noContent().build();
    }
}
