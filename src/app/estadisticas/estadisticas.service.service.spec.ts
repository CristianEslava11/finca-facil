import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { EstadisticasService, DashboardData, SexoEdadData, PoblacionData, ReportesData } from './estadisticas.service.service';
import { environment } from '../../environments/environment';

describe('EstadisticasService', () => {
  let service: EstadisticasService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/estadisticas`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(EstadisticasService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get dashboard data', () => {
    const mockDashboard: DashboardData = {
      totalAnimales: 100,
      animalesActivos: 80,
      animalesVendidos: 15,
      animalesMuertos: 5,
      totalVentas: 15,
      totalVentasDinero: 50000,
      totalComprasDinero: 30000,
      gananciaNeta: 20000,
      valorInventarioActual: 80000,
      margenGananciaPromedio: 40,
      totalMuertes: 5,
      totalNacimientos: 20,
      totalClientes: 10
    };

    service.getDashboard().subscribe(data => {
      expect(data).toEqual(mockDashboard);
      expect(data.totalAnimales).toBe(100);
    });

    const req = httpMock.expectOne(`${apiUrl}/dashboard`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDashboard);
  });

  it('should get sexo y edad data', () => {
    const mockSexoEdad: SexoEdadData = {
      porSexo: { machos: 45, hembras: 55 },
      porEdad: { crias: 20, jovenes: 30, adultos: 40, viejos: 10 }
    };

    service.getSexoEdad().subscribe(data => {
      expect(data).toEqual(mockSexoEdad);
      expect(data.porSexo.machos).toBe(45);
    });

    const req = httpMock.expectOne(`${apiUrl}/sexo-edad`);
    expect(req.request.method).toBe('GET');
    req.flush(mockSexoEdad);
  });

  it('should get poblacion data', () => {
    const mockPoblacion: PoblacionData = {
      porEstadoProductivo: {
        Normal: 50,
        Lactancia: 20,
        Gestacion: 15,
        Inactivo: 10
      },
      totalActivos: 85
    };

    service.getPoblacion().subscribe(data => {
      expect(data).toEqual(mockPoblacion);
      expect(data.totalActivos).toBe(85);
    });

    const req = httpMock.expectOne(`${apiUrl}/poblacion`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPoblacion);
  });

  it('should get reportes data', () => {
    const mockReportes: ReportesData = {
      movimientosPorTipo: { compra: 10, venta: 8, muerte: 2 },
      animalesPorUbicacion: { 'Corral A': 30, 'Corral B': 25 }
    };

    service.getReportes().subscribe(data => {
      expect(data).toEqual(mockReportes);
      expect(data.movimientosPorTipo['compra']).toBe(10);
    });

    const req = httpMock.expectOne(`${apiUrl}/reportes`);
    expect(req.request.method).toBe('GET');
    req.flush(mockReportes);
  });
});
