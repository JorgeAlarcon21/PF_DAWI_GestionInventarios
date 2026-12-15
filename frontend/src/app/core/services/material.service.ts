import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { API_CONFIG } from '../config/api.config';

import {
  Material,
  MaterialRequest
} from '../../features/materiales/models/material.models';

@Injectable({
  providedIn: 'root'
})
export class MaterialService {

  private readonly http = inject(HttpClient);

  private readonly url = `${API_CONFIG.baseUrl}/materiales`;

  listar(): Observable<Material[]> {
    return this.http.get<Material[]>(this.url);
  }

  registrar(request: MaterialRequest): Observable<Material> {
    return this.http.post<Material>(this.url, request);
  }

  actualizar(id: number, request: MaterialRequest): Observable<Material> {
    return this.http.put<Material>(`${this.url}/${id}`, request);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
