import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Cliente {
  id: string;
  nombre: string;
  email?: string;
  telefono?: string;
  direccion?: string;
}

export interface PaginatedClientesResponse {
  clientes: Cliente[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

@Injectable({
  providedIn: 'root',
})
export class ClienteService {
  
  private api = `${environment.apiUrl}/clientes`;

  constructor(private http: HttpClient) {}

  // Obtener lista paginada de clientes
  getClientes(page: number = 1, perPage: number = 20): Observable<PaginatedClientesResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());
    
    return this.http.get<PaginatedClientesResponse>(this.api, { params });
  }

  // Obtener un cliente específico
  getCliente(id: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.api}/${id}`);
  }

  // Crear nuevo cliente
  crearCliente(data: Partial<Cliente>): Observable<Cliente> {
    return this.http.post<Cliente>(this.api, data);
  }

  // Actualizar cliente existente
  actualizarCliente(id: string, data: Partial<Cliente>): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.api}/${id}`, data);
  }

  // Eliminar cliente
  eliminarCliente(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
