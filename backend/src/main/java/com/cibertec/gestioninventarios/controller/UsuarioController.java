package com.cibertec.gestioninventarios.controller;

import com.cibertec.gestioninventarios.dto.*;
import com.cibertec.gestioninventarios.service.UsuarioService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfToken;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    private final SecurityContextRepository securityContextRepository;

    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;

    // 1. Registrar usuario
    @PostMapping("/registrar")
    public ResponseEntity<UsuarioResponse> registrarUsuario(
            @Valid @RequestBody UsuarioRequest request) {

        UsuarioResponse response =
                usuarioService.registrarUsuario(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // 2. Iniciar sesión
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse) {

        Authentication authentication =
                usuarioService.autenticar(request);

        LoginResponse response =
                usuarioService.obtenerUsuarioAutenticado(
                        authentication.getName()
                );

        sessionAuthenticationStrategy.onAuthentication(
                authentication,
                httpRequest,
                httpResponse
        );

        SecurityContext context =
                SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);

        SecurityContextHolder.setContext(context);

        securityContextRepository.saveContext(
                context,
                httpRequest,
                httpResponse
        );

        return ResponseEntity.ok(response);
    }

    // 3. Consultar usuario autenticado
    @GetMapping("/me")
    public ResponseEntity<LoginResponse> obtenerUsuarioActual(
            Authentication authentication) {

        LoginResponse response =
                usuarioService.obtenerUsuarioAutenticado(
                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }
    // 4. Obtener token CSRF
    @GetMapping("/csrf")
    public ResponseEntity<CsrfToken> obtenerCsrfToken(
            CsrfToken csrfToken) {

        return ResponseEntity.ok(csrfToken);
    }
}