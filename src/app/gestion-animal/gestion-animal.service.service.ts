import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Chivo } from './models/chivo.model';
import { MovimientoAnimal } from './models/movimiento.model';
import { environment } from '../../environments/environment';

export interface PaginatedResponse<T> {
  animales: T[];
  total: number;
  page: number;
  pages: number;
  per_page: number;
}

@Injectable({
  providedIn: 'root',
})
export class GestionAnimalService {

  private api = `${environment.apiUrl}/animales`;

  constructor(private http: HttpClient) {}

  // ===== CHIVOS =====

  // Listar todos los chivos (para lista + dashboard) - CON PAGINACIÓN
  getChivos(page: number = 1, perPage: number = 20): Observable<PaginatedResponse<Chivo>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());
    
    return this.http.get<PaginatedResponse<Chivo>>(this.api, { params });
  }

  // Listar TODOS los chivos sin paginación (útil para dashboard)
  getTodosLosChivos(): Observable<Chivo[]> {
    return this.http.get<PaginatedResponse<Chivo>>(this.api, {
      params: new HttpParams().set('per_page', '1000')
    }).pipe(
      map(response => response.animales)
    );
  }

  // Obtener un chivo por id (detalle + movimientos)
  getChivo(id: string): Observable<Chivo> {
    return this.http.get<Chivo>(`${this.api}/${id}`);
  }

  // Crear chivo nuevo (pantalla registrar-animal)
  crearChivo(data: Partial<Chivo>): Observable<Chivo> {
    return this.http.post<Chivo>(this.api, data);
  }

  // Actualizar datos básicos del chivo
  actualizarChivo(id: string, data: Partial<Chivo>): Observable<Chivo> {
    return this.http.put<Chivo>(`${this.api}/${id}`, data);
  }

  // Vender un chivo
  venderChivo(id: string, ventaData: any): Observable<Chivo> {
    return this.http.post<Chivo>(`${this.api}/${id}/vender`, ventaData);
  }

  // Comprar uno o varios chivos
  comprarAnimales(compraData: any): Observable<any> {
    return this.http.post<any>(`${this.api}/compra-multiple`, compraData);
  }

  // Opcional: eliminar chivo
  eliminarChivo(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  // Registrar un movimiento (muerte, nacimiento, etc.)
  registrarMovimiento(chivoId: string, movimientoData: any): Observable<any> {
    return this.http.post<any>(`${this.api}/${chivoId}/movimiento`, movimientoData);
  }

  // ===== MOVIMIENTOS =====
  // Los movimientos tienen su propio endpoint separado
  // Ver movimientos-animal.service.service.ts
}
