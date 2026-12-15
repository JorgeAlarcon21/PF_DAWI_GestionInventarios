import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  Movimiento,
  MovimientoRequest
} from '../../features/movimientos/models/movimiento.models';

@Injectable({
  providedIn: 'root'
})
export class MovimientoService {

  private readonly http = inject(HttpClient);

  private readonly url = `${API_CONFIG.baseUrl}/movimientos`;

  listar(): Observable<Movimiento[]> {
    return this.http.get<Movimiento[]>(this.url);
  }

  registrar(request: MovimientoRequest): Observable<Movimiento> {
    return this.http.post<Movimiento>(this.url, request);
  }
}
