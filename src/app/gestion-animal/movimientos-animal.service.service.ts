import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { MovimientoAnimal } from './models/movimiento.model';
import { environment } from '../../environments/environment';

export interface MovimientosResponse {
  movimientos: MovimientoAnimal[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class MovimientosAnimalService {

  private api = `${environment.apiUrl}/movimientos`;

  constructor(private http: HttpClient) {}

  // Obtener historial de movimientos de un animal (el backend retorna un objeto con array)
  getMovimientosByAnimal(animalId: string): Observable<MovimientoAnimal[]> {
    return this.http.get<MovimientosResponse>(`${this.api}/animal/${animalId}`).pipe(
      map(response => response.movimientos)
    );
  }

  // Registrar nuevo movimiento
  registrarMovimiento(movimiento: Partial<MovimientoAnimal>): Observable<MovimientoAnimal> {
    return this.http.post<MovimientoAnimal>(this.api, movimiento);
  }
}
