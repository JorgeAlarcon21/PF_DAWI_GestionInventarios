
import { Component, inject, signal } from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {

  // 1. Inyección de dependencias
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  // 2. Estados reactivos
  readonly cargando = signal(false);
  readonly mensajeError = signal('');
  readonly mensajeExito = signal('');

  // 3. Formulario reactivo
  readonly formulario = this.fb.nonNullable.group({

    username: [
      '',
      [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(80)
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Registro.validarBytesPassword
      ]
    ],

    confirmarPassword: [
      '',
      Validators.required
    ]

  }, {
    validators: Registro.validarPasswords
  });

  // 4. Validar coincidencia de contraseñas
  private static validarPasswords(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;

    const confirmar =
      control.get('confirmarPassword')?.value;

    return password === confirmar
      ? null
      : { passwordsNoCoinciden: true };
  }

  // 5. Validar límite de BCrypt
  private static validarBytesPassword(
    control: AbstractControl
  ): ValidationErrors | null {

    const bytes = new TextEncoder()
      .encode(control.value ?? '').length;

    return bytes > 72
      ? { passwordExcedeBytes: true }
      : null;
  }

  // 6. Registrar usuario
  registrar(): void {

    if (this.cargando()) {
      return;
    }

    this.mensajeError.set('');
    this.mensajeExito.set('');

    const username =
      this.formulario.controls.username.value.trim();

    this.formulario.controls.username.setValue(username);

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { password } =
      this.formulario.getRawValue();

    this.cargando.set(true);

    this.authService.registrar({
      username,
      password
    }).pipe(

      finalize(() => {
        this.cargando.set(false);
      })

    ).subscribe({

      next: (usuario) => {

        this.mensajeExito.set(
          `Usuario ${usuario.username} registrado correctamente`
        );

        this.formulario.reset();
      },

      error: (error: HttpErrorResponse) => {

        this.mensajeError.set(
          error.error?.mensaje ??
          'No se pudo registrar el usuario'
        );
      }
    });
  }
}
EOF