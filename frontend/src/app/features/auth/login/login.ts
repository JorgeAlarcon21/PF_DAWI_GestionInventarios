
import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  // 1. Inyección de dependencias
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // 2. Estados reactivos
  readonly cargando = signal(false);
  readonly mensajeError = signal('');
  readonly mensajeExito = signal('');
  readonly mostrarPassword = signal(false);

  // 3. Formulario reactivo
  readonly formulario = this.fb.nonNullable.group({

    username: [
      '',
      Validators.required
    ],

    password: [
      '',
      Validators.required
    ]

  });

  // 4. Mostrar u ocultar contraseña
  alternarPassword(): void {

    this.mostrarPassword.update(valor => !valor);
  }

  // 5. Iniciar sesión
  iniciarSesion(): void {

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

    this.authService.login({
      username,
      password
    }).pipe(

      finalize(() => {
        this.cargando.set(false);
      })

    ).subscribe({

      next: (usuario) => {

        this.mensajeExito.set(
          `Bienvenido, ${usuario.username}`
        );

        this.formulario.reset();
        this.mostrarPassword.set(false);
        void this.router.navigate(['/inicio']);
      },

      error: (error: HttpErrorResponse) => {

        this.mensajeError.set(
          error.error?.mensaje ??
          'No se pudo iniciar sesión'
        );
      }

    });
  }
}
EOF