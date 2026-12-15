import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { MaterialService } from './material.service';
import { API_CONFIG } from '../config/api.config';

describe('MaterialService', () => {

  let servicio: MaterialService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    servicio = TestBed.inject(MaterialService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe listar materiales con GET', () => {
    servicio.listar().subscribe(lista => expect(lista.length).toBe(1));
    const req = http.expectOne(`${API_CONFIG.baseUrl}/materiales`);
    expect(req.request.method).toBe('GET');
    req.flush([{
      id: 1, nombre: 'Lapicero', descripcion: null,
      stock: 0, categoriaId: 1, categoriaNombre: 'Escritura'
    }]);
  });

  it('debe registrar sin enviar stock', () => {
    servicio.registrar({
      nombre: 'Lapicero', descripcion: null, categoriaId: 1
    }).subscribe();
    const req = http.expectOne(`${API_CONFIG.baseUrl}/materiales`);
    expect(req.request.method).toBe('POST');
    expect('stock' in (req.request.body as object)).toBe(false);
    req.flush({});
  });

  it('debe eliminar con DELETE', () => {
    servicio.eliminar(3).subscribe();
    const req = http.expectOne(`${API_CONFIG.baseUrl}/materiales/3`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
