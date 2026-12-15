import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { MovimientoService } from './movimiento.service';
import { API_CONFIG } from '../config/api.config';

describe('MovimientoService', () => {

  let servicio: MovimientoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    servicio = TestBed.inject(MovimientoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe registrar una entrada con POST', () => {
    servicio.registrar({
      materialId: 1, tipo: 'ENTRADA', cantidad: 50, observacion: null
    }).subscribe();
    const req = http.expectOne(`${API_CONFIG.baseUrl}/movimientos`);
    expect(req.request.method).toBe('POST');
    expect((req.request.body as { tipo: string }).tipo).toBe('ENTRADA');
    req.flush({});
  });

  it('debe listar el historial con GET', () => {
    servicio.listar().subscribe();
    const req = http.expectOne(`${API_CONFIG.baseUrl}/movimientos`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });
});
