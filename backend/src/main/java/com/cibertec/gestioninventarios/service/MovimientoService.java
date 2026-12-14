package com.cibertec.gestioninventarios.service;

import com.cibertec.gestioninventarios.dto.MovimientoRequest;
import com.cibertec.gestioninventarios.dto.MovimientoResponse;
import com.cibertec.gestioninventarios.exception.RecursoNoEncontradoException;
import com.cibertec.gestioninventarios.exception.StockInsuficienteException;
import com.cibertec.gestioninventarios.model.Material;
import com.cibertec.gestioninventarios.model.Movimiento;
import com.cibertec.gestioninventarios.model.TipoMovimiento;
import com.cibertec.gestioninventarios.model.Usuario;
import com.cibertec.gestioninventarios.repository.MaterialRepository;
import com.cibertec.gestioninventarios.repository.MovimientoRepository;
import com.cibertec.gestioninventarios.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MovimientoService {

    private final MovimientoRepository movimientoRepository;
    private final MaterialRepository materialRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional
    public MovimientoResponse registrarMovimiento(MovimientoRequest request, String username) {
        Material material = materialRepository.findById(request.materialId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Material no encontrado"));

        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));

        int nuevoStock = material.getStock();
        if (request.tipo() == TipoMovimiento.ENTRADA) {
            nuevoStock += request.cantidad();
        } else if (request.tipo() == TipoMovimiento.SALIDA) {
            if (request.cantidad() > material.getStock()) {
                throw new StockInsuficienteException("Stock insuficiente para realizar la salida");
            }
            nuevoStock -= request.cantidad();
        }

        material.setStock(nuevoStock);
        materialRepository.save(material);

        Movimiento movimiento = new Movimiento();
        movimiento.setMaterial(material);
        movimiento.setUsuario(usuario);
        movimiento.setTipo(request.tipo());
        movimiento.setCantidad(request.cantidad());
        movimiento.setFecha(LocalDateTime.now());
        movimiento.setObservacion(request.observacion());

        Movimiento guardado = movimientoRepository.save(movimiento);

        return mapearAResponse(guardado, nuevoStock);
    }

    public List<MovimientoResponse> listarMovimientos() {
        return movimientoRepository.findAllByOrderByFechaDesc()
                .stream()
                .map(m -> mapearAResponse(m, m.getMaterial().getStock()))
                .collect(Collectors.toList());
    }

    private MovimientoResponse mapearAResponse(Movimiento m, Integer stockActual) {
        return new MovimientoResponse(
                m.getId(),
                m.getMaterial().getId(),
                m.getMaterial().getNombre(),
                m.getUsuario().getId(),
                m.getUsuario().getUsername(),
                m.getTipo(),
                m.getCantidad(),
                m.getFecha(),
                m.getObservacion(),
                stockActual
        );
    }
}