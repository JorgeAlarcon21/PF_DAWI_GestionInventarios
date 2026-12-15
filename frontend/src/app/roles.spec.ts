import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, isObservable } from 'rxjs';

import { API_CONFIG } from './core/config/api.config';
import { authGuard } from './core/guards/auth.guard';
import { sesionInterceptor } from './core/interceptors/sesion.interceptor';
import { AuthService } from './core/services/auth.service';
import { RolUsuario } from './features/auth/models/auth.models';
import { Categorias } from './features/categorias/categorias';
import { Materiales } from './features/materiales/materiales';
import { Movimientos } from './features/movimientos/movimientos';
import { Navbar } from './shared/components/navbar/navbar';

describe('Permisos del inventario', () => {
  const api = API_CONFIG.baseUrl;
  const categoria = { id: 1, nombre: 'Oficina' };
  const material = {
    id: 2, nombre: 'Cuaderno', descripcion: null,
    categoriaId: 1, categoriaNombre: 'Oficina', stock: 12
  };
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([sesionInterceptor])),
        provideHttpClientTesting()
      ]
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function recuperarSesion(rol: RolUsuario) {
    auth.obtenerUsuarioActual().subscribe();
    http.expectOne(`${api}/usuarios/me`).flush({ id: 1, username: 'prueba', rol });
  }

  it('conserva el rol del login hasta cerrar sesión', () => {
    auth.login({ username: 'prueba', password: 'claveDePrueba' }).subscribe();
    http.expectOne(`${api}/usuarios/login`).flush({
      id: 1, username: 'prueba', rol: 'ADMIN', mensaje: 'Bienvenido'
    });
    expect(auth.esAdmin()).toBe(true);
    auth.logout().subscribe();
    http.expectOne(`${api}/usuarios/logout`).flush({ mensaje: 'Sesión cerrada' });
    expect(auth.esAdmin()).toBe(false);
    expect(auth.usuarioActual()).toBeNull();
  });

  for (const rol of ['USER', 'ADMIN'] as const) {
    it(`muestra el rol ${rol} y los controles de catálogo correspondientes`, () => {
      recuperarSesion(rol);
      const barra = TestBed.createComponent(Navbar);
      barra.detectChanges();
      expect(barra.nativeElement.textContent).toContain(rol);

      const categorias = TestBed.createComponent(Categorias);
      categorias.detectChanges();
      http.expectOne(`${api}/categorias`).flush([categoria]);
      const materiales = TestBed.createComponent(Materiales);
      materiales.detectChanges();
      if (rol === 'ADMIN') {
        http.expectOne(`${api}/categorias`).flush([categoria]);
      }
      http.expectOne(`${api}/materiales`).flush([material]);

      for (const vista of [categorias, materiales]) {
        vista.detectChanges();
        const pagina = vista.nativeElement as HTMLElement;
        expect(pagina.querySelector('tbody')?.textContent).toContain('Oficina');
        expect(!!pagina.querySelector('form')).toBe(rol === 'ADMIN');
        for (const accion of ['Acciones', 'Editar', 'Eliminar']) {
          expect(pagina.textContent?.includes(accion)).toBe(rol === 'ADMIN');
        }
      }
      expect(materiales.nativeElement.textContent).toContain('12');
    });

    it(`permite a ${rol} registrar y consultar movimientos`, () => {
      recuperarSesion(rol);
      const vista = TestBed.createComponent(Movimientos);
      vista.detectChanges();
      http.expectOne(`${api}/materiales`).flush([material]);
      http.expectOne(`${api}/movimientos`).flush([]);
      vista.detectChanges();
      expect(vista.nativeElement.querySelector('form')).not.toBeNull();
      expect(vista.nativeElement.textContent).toContain('Historial');
    });
  }

  it('muestra un aviso ante 403 sin perder la sesión ni navegar al login', () => {
    recuperarSesion('USER');
    const router = TestBed.inject(Router);
    const navegar = vi.spyOn(router, 'navigate');
    const vista = TestBed.createComponent(Categorias);
    vista.detectChanges();
    http.expectOne(`${api}/categorias`).flush(null, { status: 403, statusText: 'Forbidden' });
    vista.detectChanges();
    expect(vista.nativeElement.querySelector('[role=alert]').textContent).toContain('permiso');
    expect(auth.autenticado()).toBe(true);
    expect(navegar).not.toHaveBeenCalled();
  });

  it('cancela la navegación sin redirigir al login si /me devuelve 403', async () => {
    recuperarSesion('USER');
    const resultado = TestBed.runInInjectionContext(() =>
      authGuard(new ActivatedRouteSnapshot(), {} as RouterStateSnapshot)
    );
    if (!isObservable(resultado)) {
      throw new Error('Se esperaba la consulta de sesión');
    }
    const destino = firstValueFrom(resultado);
    http.expectOne(`${api}/usuarios/me`).flush(null, { status: 403, statusText: 'Forbidden' });
    expect(await destino).toBe(false);
    expect(auth.autenticado()).toBe(true);
    expect(auth.mensajeAcceso()).toContain('permiso');
  });
});
