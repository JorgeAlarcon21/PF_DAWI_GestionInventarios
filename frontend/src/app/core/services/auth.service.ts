
import {
  Injectable,
  inject,
  signal,
  computed
} from '@angular/core';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import {
  Observable,
  tap,
  catchError,
  throwError
} from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  UsuarioRequest,
  UsuarioResponse,
  LoginRequest,
  LoginResponse,
  CsrfResponse
} from '../../features/auth/models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);

  private readonly url = `${API_CONFIG.baseUrl}/usuarios`;

  // 1. Estado del usuario
  private readonly usuarioSignal =
    signal<UsuarioResponse | null>(null);

  readonly usuarioActual =
    this.usuarioSignal.asReadonly();

  readonly autenticado = computed(
    () => this.usuarioSignal() !== null
  );

  // 2. Obtener token CSRF
  obtenerCsrf(): Observable<CsrfResponse> {

    return this.http.get<CsrfResponse>(
      `${this.url}/csrf`
    );
  }

  // 3. Registrar usuario
  registrar(
    request: UsuarioRequest
  ): Observable<UsuarioResponse> {

    return this.http.post<UsuarioResponse>(
      `${this.url}/registrar`,
      request
    );
  }

  // 4. Iniciar sesión
  login(
    request: LoginRequest
  ): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.url}/login`,
      request
    ).pipe(

      tap(response => {
        this.usuarioSignal.set({
          id: response.id,
          username: response.username
        });
      })
    );
  }

  // 5. Consultar usuario autenticado
  obtenerUsuarioActual(): Observable<UsuarioResponse> {

    return this.http.get<UsuarioResponse>(
      `${this.url}/me`
    ).pipe(

      tap(usuario => {
        this.usuarioSignal.set(usuario);
      }),

      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {
          this.usuarioSignal.set(null);
        }

        return throwError(() => error);
      })
    );
  }

  // 6. Limpiar la sesión local (sesión vencida)
  limpiarSesion(): void {
    this.usuarioSignal.set(null);
  }

  // 7. Cerrar sesión
  logout(): Observable<{ mensaje: string }> {

    return this.http.post<{ mensaje: string }>(
      `${this.url}/logout`,
      {}
    ).pipe(

      tap(() => {
        this.usuarioSignal.set(null);
      })
    );
  }
}
