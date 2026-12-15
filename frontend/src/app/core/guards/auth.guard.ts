import { inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {

  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.obtenerUsuarioActual().pipe(

    map(() => true),

    catchError((error: HttpErrorResponse) => {
      if (error.status === 403) {
        return of(false);
      }
      return of(router.createUrlTree(['/login']));
    })

  );
};
