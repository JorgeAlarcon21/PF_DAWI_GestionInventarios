package com.cibertec.gestioninventarios.service;

import com.cibertec.gestioninventarios.dto.*;
import com.cibertec.gestioninventarios.model.Usuario;
import com.cibertec.gestioninventarios.repository.UsuarioRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.BadCredentialsException;

import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    // 1. Registrar usuario
    @Transactional
    public UsuarioResponse registrarUsuario(UsuarioRequest request) {

        String username = request.getUsername().trim();

        if (username.length() < 3) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El usuario debe tener al menos 3 caracteres"
            );
        }

        if (usuarioRepository.existsByUsername(username)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El nombre de usuario ya existe"
            );
        }

        if (request.getPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La contraseña no debe superar los 72 bytes"
            );
        }

        Usuario usuario = new Usuario();

        usuario.setUsername(username);

        usuario.setPassword(
                passwordEncoder.encode(request.getPassword())
        );

        try {
            Usuario usuarioGuardado =
                    usuarioRepository.saveAndFlush(usuario);

            return convertirResponse(usuarioGuardado);

        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "No se pudo registrar el usuario por una restricción de datos"
            );
        }
    }

    // 2. Verificar credenciales
    @Transactional(readOnly = true)
    public Authentication autenticar(LoginRequest request) {

        if (request.getPassword()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Credenciales incorrectas"
            );
        }

        try {

            return authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername().trim(),
                            request.getPassword()
                    )
            );

        } catch (BadCredentialsException e) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Credenciales incorrectas"
            );
        }
    }

    @Transactional(readOnly = true)
    public LoginResponse obtenerUsuarioAutenticado(String username) {

        Usuario usuario = usuarioRepository
                .findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario no encontrado"
                ));

        return new LoginResponse(
                usuario.getId(),
                usuario.getUsername(),
                usuario.getRol(),
                "Inicio de sesión exitoso"
        );
    }

    // 3. Convertir Entity a DTO
    private UsuarioResponse convertirResponse(Usuario usuario) {

        return new UsuarioResponse(
                usuario.getId(),
                usuario.getUsername()
        );
    }
}
