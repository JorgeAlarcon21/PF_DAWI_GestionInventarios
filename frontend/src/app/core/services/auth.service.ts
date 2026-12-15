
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
  UsuarioAutenticado,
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
    signal<UsuarioAutenticado | null>(null);

  readonly mensajeAcceso = signal('');

  readonly usuarioActual =
    this.usuarioSignal.asReadonly();

  readonly autenticado = computed(
    () => this.usuarioSignal() !== null
  );

  readonly esAdmin = computed(
    () => this.usuarioSignal()?.rol === 'ADMIN'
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
        this.mensajeAcceso.set('');
        this.usuarioSignal.set({
          id: response.id,
          username: response.username,
          rol: response.rol
        });
      })
    );
  }

  // 5. Consultar usuario autenticado
  obtenerUsuarioActual(): Observable<UsuarioAutenticado> {

    return this.http.get<UsuarioAutenticado>(
      `${this.url}/me`
    ).pipe(

      tap(usuario => {
        this.mensajeAcceso.set('');
        this.usuarioSignal.set(usuario);
      }),

      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {
          this.limpiarSesion();
        } else if (error.status === 403) {
          this.mensajeAcceso.set('No tienes permiso para acceder a esta pantalla.');
        }

        return throwError(() => error);
      })
    );
  }

  // 6. Limpiar la sesión local (sesión vencida)
  limpiarSesion(): void {
    this.mensajeAcceso.set('');
    this.usuarioSignal.set(null);
  }

  // 7. Cerrar sesión
  logout(): Observable<{ mensaje: string }> {

    return this.http.post<{ mensaje: string }>(
      `${this.url}/logout`,
      {}
    ).pipe(

      tap(() => {
        this.limpiarSesion();
      })
    );
  }
}
