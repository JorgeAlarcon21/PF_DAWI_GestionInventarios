import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { AuthService } from './core/services/auth.service';
import { Navbar } from './shared/components/navbar/navbar';

describe('App', () => {

  const autenticado = signal(false);

  const authServiceMock = {
    autenticado: autenticado,
    mensajeAcceso: signal('')
  };

  beforeEach(async () => {

    autenticado.set(false);

    await TestBed.configureTestingModule({
      imports: [App],

      providers: [
        provideRouter([]),

        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]

    })
    .overrideComponent(Navbar, {
      set: {
        template: '',
        imports: []
      }
    })
    .compileComponents();

  });

  // CP01 - Creacion del componente principal
  it('debe crear el componente principal', () => {

    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();

  });

  // CP02 - Contenedor de navegacion
  it('debe renderizar el router-outlet', () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('router-outlet')
    ).not.toBeNull();

  });

  // CP03 - Usuario no autenticado
  it('debe ocultar el navbar sin autenticacion', () => {

    autenticado.set(false);

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('app-navbar')
    ).toBeNull();

  });

  // CP04 - Usuario autenticado
  it('debe mostrar el navbar con autenticacion', () => {

    autenticado.set(true);

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('app-navbar')
    ).not.toBeNull();

  });

  // CP05 - Cambio de estado de autenticacion
  it('debe ocultar el navbar al cerrar sesion', () => {

    autenticado.set(true);

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(
      compiled.querySelector('app-navbar')
    ).not.toBeNull();

    autenticado.set(false);

    fixture.detectChanges();

    expect(
      compiled.querySelector('app-navbar')
    ).toBeNull();

  });

});
