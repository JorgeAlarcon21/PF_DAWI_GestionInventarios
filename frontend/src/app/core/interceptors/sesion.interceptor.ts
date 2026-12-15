import { inject } from '@angular/core';
import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { API_CONFIG } from '../config/api.config';
import { AuthService } from '../services/auth.service';

// Rutas donde un 401 es una respuesta esperada (no es sesión vencida)
const RUTAS_EXCLUIDAS = [
  `${API_CONFIG.baseUrl}/usuarios/login`,
  `${API_CONFIG.baseUrl}/usuarios/me`,
  `${API_CONFIG.baseUrl}/usuarios/registrar`
];

export const sesionInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(

    catchError((error: HttpErrorResponse) => {

      const excluida = RUTAS_EXCLUIDAS.includes(req.url);

      if (error.status === 401 && !excluida) {
        authService.limpiarSesion();
        void router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
