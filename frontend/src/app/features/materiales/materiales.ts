import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { MaterialService } from '../../core/services/material.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { Material } from './models/material.models';
import { Categoria } from '../categorias/models/categoria.models';
import { obtenerMensajeError } from '../../shared/utils/mensaje-error';

// Umbral para advertir stock bajo
const STOCK_BAJO = 10;

@Component({
  selector: 'app-materiales',
  imports: [ReactiveFormsModule],
  templateUrl: './materiales.html'
})
export class Materiales implements OnInit {

  // 1. Inyección de dependencias
  private readonly fb = inject(FormBuilder);
  protected readonly esAdmin = inject(AuthService).esAdmin;
  private readonly materialService = inject(MaterialService);
  private readonly categoriaService = inject(CategoriaService);

  // 2. Estados reactivos
  readonly materiales = signal<Material[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly editandoId = signal<number | null>(null);
  readonly eliminandoId = signal<number | null>(null);
  readonly mensajeError = signal('');
  readonly mensajeExito = signal('');

  // 3. Formulario reactivo (sin stock: solo lo modifican los movimientos)
  readonly formulario = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(250)]],
    categoriaId: [0, [Validators.min(1)]]
  });

  ngOnInit(): void {
    if (this.esAdmin()) {
      this.cargarCategorias();
    }
    this.cargar();
  }

  // 4. Carga de datos
  cargarCategorias(): void {
    this.categoriaService.listar().subscribe({
      next: (lista) => this.categorias.set(lista),
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudieron cargar las categorías'
      )
    });
  }

  cargar(): void {

    this.cargando.set(true);

    this.materialService.listar().pipe(
      finalize(() => this.cargando.set(false))
    ).subscribe({
      next: (lista) => this.materiales.set(lista),
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudieron cargar los materiales'
      )
    });
  }

  // 5. Estado visual del stock
  claseStock(stock: number): string {
    if (stock === 0) {
      return 'insignia insignia-cero';
    }
    return stock <= STOCK_BAJO
      ? 'insignia insignia-bajo'
      : 'insignia insignia-ok';
  }

  textoStock(stock: number): string {
    if (stock === 0) {
      return 'Sin stock';
    }
    return stock <= STOCK_BAJO ? 'Stock bajo' : 'Disponible';
  }

  // 6. Guardar (alta o edición)
  guardar(): void {

    if (this.guardando()) {
      return;
    }

    this.limpiarMensajes();

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const descripcion = valores.descripcion.trim();

    const request = {
      nombre: valores.nombre.trim(),
      descripcion: descripcion === '' ? null : descripcion,
      categoriaId: Number(valores.categoriaId)
    };

    const id = this.editandoId();

    const operacion = id === null
      ? this.materialService.registrar(request)
      : this.materialService.actualizar(id, request);

    this.guardando.set(true);

    operacion.pipe(
      finalize(() => this.guardando.set(false))
    ).subscribe({
      next: () => {
        this.mensajeExito.set(
          id === null
            ? 'Material registrado correctamente'
            : 'Material actualizado correctamente'
        );
        this.cancelarEdicion();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => this.mostrarError(
        error,
        'No se pudo guardar el material'
      )
    });
  }

  // 7. Edición
  editar(material: Material): void {
    this.limpiarMensajes();
    this.eliminandoId.set(null);
    this.editandoId.set(material.id);
    this.formulario.setValue({
      nombre: material.nombre,
      descripcion: material.descripcion ?? '',
      categoriaId: material.categoriaId
    });
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
    this.formulario.reset({ nombre: '', descripcion: '', categoriaId: 0 });
  }

  // 8. Eliminación con confirmación
  pedirConfirmacion(id: number): void {
    this.limpiarMensajes();
    this.eliminandoId.set(id);
  }

  cancelarEliminacion(): void {
    this.eliminandoId.set(null);
  }

  confirmarEliminacion(id: number): void {

    this.limpiarMensajes();

    this.materialService.eliminar(id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.mensajeExito.set('Material eliminado correctamente');
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.eliminandoId.set(null);
        this.mostrarError(error, 'No se pudo eliminar el material');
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
