import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DashboardData {
  totalAnimales: number;
  animalesActivos: number;
  animalesVendidos: number;
  animalesMuertos: number;
  totalVentas: number;
  totalVentasDinero: number;
  totalComprasDinero: number;
  gananciaNeta: number;
  valorInventarioActual: number;
  margenGananciaPromedio: number;
  totalMuertes: number;
  totalNacimientos: number;
  totalClientes: number;
}

export interface SexoEdadData {
  porSexo: {
    machos: number;
    hembras: number;
  };
  porEdad: {
    crias: number;
    jovenes: number;
    adultos: number;
    viejos: number;
  };
}

export interface PoblacionData {
  porEstadoProductivo: {
    Normal: number;
    Lactancia: number;
    Gestacion: number;
    Inactivo: number;
  };
  totalActivos: number;
}

export interface ReportesData {
  movimientosPorTipo: { [tipo: string]: number };
  animalesPorUbicacion: { [ubicacion: string]: number };
}

@Injectable({
  providedIn: 'root',
})
export class EstadisticasService {
  
  private api = `${environment.apiUrl}/estadisticas`;

  constructor(private http: HttpClient) {}

  // Obtener datos del dashboard principal
  getDashboard(): Observable<DashboardData> {
    return this.http.get<DashboardData>(`${this.api}/dashboard`);
  }

  // Obtener distribución por sexo y edad
  getSexoEdad(): Observable<SexoEdadData> {
    return this.http.get<SexoEdadData>(`${this.api}/sexo-edad`);
  }

  // Obtener datos de población
  getPoblacion(): Observable<PoblacionData> {
    return this.http.get<PoblacionData>(`${this.api}/poblacion`);
  }

  // Obtener reportes generales
  getReportes(): Observable<ReportesData> {
    return this.http.get<ReportesData>(`${this.api}/reportes`);
  }
}
