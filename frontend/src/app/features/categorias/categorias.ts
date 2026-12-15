import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { Categoria } from './models/categoria.models';
import { obtenerMensajeError } from '../../shared/utils/mensaje-error';

@Component({
  selector: 'app-categorias',
  imports: [ReactiveFormsModule],
  templateUrl: './categorias.html'
})
export class Categorias implements OnInit {

  // 1. Inyección de dependencias
  private readonly fb = inject(FormBuilder);
  protected readonly esAdmin = inject(AuthService).esAdmin;
  private readonly categoriaService = inject(CategoriaService);

  // 2. Estados reactivos
  readonly categorias = signal<Categoria[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly editandoId = signal<number | null>(null);
  readonly eliminandoId = signal<number | null>(null);
  readonly mensajeError = signal('');
  readonly mensajeExito = signal('');

  // 3. Formulario reactivo
  readonly formulario = this.fb.nonNullable.group({
    nombre: [
      '',
      [Validators.required, Validators.maxLength(80)]
    ]
  });

  ngOnInit(): void {
    this.cargar();
  }

  // 4. Cargar la lista
  cargar(): void {

    this.cargando.set(true);

    this.categoriaService.listar().pipe(
      finalize(() => this.cargando.set(false))
    ).subscribe({
      next: (lista) => this.categorias.set(lista),
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudieron cargar las categorías'
      )
    });
  }

  // 5. Guardar (alta o edición)
  guardar(): void {

    if (this.guardando()) {
      return;
    }

    this.limpiarMensajes();

    const nombre = this.formulario.controls.nombre.value.trim();
    this.formulario.controls.nombre.setValue(nombre);

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const id = this.editandoId();
    const request = { nombre };

    const operacion = id === null
      ? this.categoriaService.registrar(request)
      : this.categoriaService.actualizar(id, request);

    this.guardando.set(true);

    operacion.pipe(
      finalize(() => this.guardando.set(false))
    ).subscribe({
      next: () => {
        this.mensajeExito.set(
          id === null
            ? 'Categoría registrada correctamente'
            : 'Categoría actualizada correctamente'
        );
        this.cancelarEdicion();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudo guardar la categoría'
      )
    });
  }

  // 6. Edición
  editar(categoria: Categoria): void {
    this.limpiarMensajes();
    this.eliminandoId.set(null);
    this.editandoId.set(categoria.id);
    this.formulario.setValue({ nombre: categoria.nombre });
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
    this.formulario.reset();
  }

  // 7. Eliminación con confirmación
  pedirConfirmacion(id: number): void {
    this.limpiarMensajes();
    this.eliminandoId.set(id);
  }

  cancelarEliminacion(): void {
    this.eliminandoId.set(null);
  }

  confirmarEliminacion(id: number): void {

    this.limpiarMensajes();

    this.categoriaService.eliminar(id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.mensajeExito.set('Categoría eliminada correctamente');
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.eliminandoId.set(null);
        this.mostrarError(error, 'No se pudo eliminar la categoría');
      }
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
