import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { MovimientoService } from '../../core/services/movimiento.service';
import { MaterialService } from '../../core/services/material.service';
import {
  Movimiento,
  TipoMovimiento
} from './models/movimiento.models';
import { Material } from '../materiales/models/material.models';
import { obtenerMensajeError } from '../../shared/utils/mensaje-error';

@Component({
  selector: 'app-movimientos',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './movimientos.html'
})
export class Movimientos implements OnInit {

  // 1. Inyección de dependencias
  private readonly fb = inject(FormBuilder);
  private readonly movimientoService = inject(MovimientoService);
  private readonly materialService = inject(MaterialService);

  // 2. Estados reactivos
  readonly movimientos = signal<Movimiento[]>([]);
  readonly materiales = signal<Material[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly mensajeError = signal('');
  readonly mensajeExito = signal('');

  // 3. Formulario reactivo
  readonly formulario = this.fb.nonNullable.group({
    materialId: [0, [Validators.min(1)]],
    tipo: ['ENTRADA' as TipoMovimiento, Validators.required],
    cantidad: [1, [Validators.required, Validators.min(1)]],
    observacion: ['', [Validators.maxLength(250)]]
  });

  ngOnInit(): void {
    this.cargarMateriales();
    this.cargarHistorial();
  }

  // 4. Carga de datos
  cargarMateriales(): void {
    this.materialService.listar().subscribe({
      next: (lista) => this.materiales.set(lista),
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudieron cargar los materiales'
      )
    });
  }

  cargarHistorial(): void {

    this.cargando.set(true);

    this.movimientoService.listar().pipe(
      finalize(() => this.cargando.set(false))
    ).subscribe({
      next: (lista) => this.movimientos.set(this.ordenarPorFecha(lista)),
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudo cargar el historial'
      )
    });
  }

  // Más reciente primero
  private ordenarPorFecha(lista: Movimiento[]): Movimiento[] {
    return [...lista].sort(
      (a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id
    );
  }

  // 5. Registrar movimiento
  registrar(): void {

    if (this.guardando()) {
      return;
    }

    this.limpiarMensajes();

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const observacion = valores.observacion.trim();

    this.guardando.set(true);

    this.movimientoService.registrar({
      materialId: Number(valores.materialId),
      tipo: valores.tipo,
      cantidad: Number(valores.cantidad),
      observacion: observacion === '' ? null : observacion
    }).pipe(
      finalize(() => this.guardando.set(false))
    ).subscribe({
      next: (movimiento) => {
        this.mensajeExito.set(
          `${movimiento.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} registrada. ` +
          `Saldo actual de ${movimiento.materialNombre}: ${movimiento.stockActual}`
        );
        this.formulario.reset({
          materialId: 0,
          tipo: 'ENTRADA',
          cantidad: 1,
          observacion: ''
        });
        this.cargarMateriales();
        this.cargarHistorial();
      },
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudo registrar el movimiento'
      )
    });
  }

  private mostrarError(error: HttpErrorResponse, defecto: string): void {
    this.mensajeError.set(obtenerMensajeError(error, defecto));
  }

  private limpiarMensajes(): void {
    this.mensajeError.set('');
    this.mensajeExito.set('');
  }
}
