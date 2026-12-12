
import { inject } from '@angular/core';

import {
  HttpClient,
  HttpInterceptorFn
} from '@angular/common/http';

import { switchMap } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  CsrfResponse
} from '../../features/auth/models/auth.models';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  // 1. Verificar que la solicitud pertenece a nuestra API
  const esNuestraApi =
    req.url === API_CONFIG.baseUrl ||
    req.url.startsWith(`${API_CONFIG.baseUrl}/`);

  if (!esNuestraApi) {
    return next(req);
  }

  // 2. Habilitar el envío de cookies
  const solicitudConCredenciales = req.clone({
    withCredentials: true
  });

  // 3. Identificar operaciones que requieren CSRF
  const metodosSeguros = [
    'GET',
    'HEAD',
    'OPTIONS',
    'TRACE'
  ];

  if (metodosSeguros.includes(req.method.toUpperCase())) {
    return next(solicitudConCredenciales);
  }

  // 4. Obtener el token CSRF
  const http = inject(HttpClient);

  return http.get<CsrfResponse>(
    `${API_CONFIG.baseUrl}/usuarios/csrf`,
    { withCredentials: true }
  ).pipe(

    // 5. Incorporar el token a la solicitud original
    switchMap(csrf => {

      const solicitudProtegida =
        solicitudConCredenciales.clone({
          setHeaders: {
            [csrf.headerName]: csrf.token
          }
        });

      return next(solicitudProtegida);
    })
  );
};
