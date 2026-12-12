package com.cibertec.gestioninventarios.controller;

import com.cibertec.gestioninventarios.dto.MovimientoRequest;
import com.cibertec.gestioninventarios.dto.MovimientoResponse;
import com.cibertec.gestioninventarios.service.MovimientoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movimientos")
@RequiredArgsConstructor
public class MovimientoController {

    private final MovimientoService movimientoService;

    @PostMapping
    public ResponseEntity<MovimientoResponse> registrar(@Valid @RequestBody MovimientoRequest request) {
        // Obtenemos el nombre del usuario autenticado desde la sesión de Spring Security
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        MovimientoResponse response = movimientoService.registrarMovimiento(request, username);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<MovimientoResponse>> listar() {
        return ResponseEntity.ok(movimientoService.listarMovimientos());
    }
}