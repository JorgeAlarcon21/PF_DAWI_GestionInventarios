import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {

  protected readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  protected readonly cerrandoSesion = signal(false);

  protected readonly mensajeError = signal('');

  cerrarSesion(): void {

    if (this.cerrandoSesion()) {
      return;
    }

    this.cerrandoSesion.set(true);
    this.mensajeError.set('');

    this.authService.logout().pipe(

      finalize(() => {
        this.cerrandoSesion.set(false);
      })

    ).subscribe({

      next: () => {
        void this.router.navigate(
          ['/login'],
          { replaceUrl: true }
        );
      },

      error: (error: HttpErrorResponse) => {

        this.mensajeError.set(
          error.error?.mensaje ||
          'No se pudo cerrar la sesión. Inténtalo nuevamente.'
        );

      }

    });
  }
}
