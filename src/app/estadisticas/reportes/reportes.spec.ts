import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { Reportes } from './reportes';
import { EstadisticasService, ReportesData } from '../estadisticas.service.service';

describe('Reportes', () => {
  let component: Reportes;
  let fixture: ComponentFixture<Reportes>;
  let estadisticasService: jasmine.SpyObj<EstadisticasService>;

  const mockReportesData: ReportesData = {
    movimientosPorTipo: {
      'Compra': 10,
      'Venta': 5,
      'Nacimiento': 8,
      'Muerte': 2
    },
    animalesPorUbicacion: {
      'Corral 1': 15,
      'Corral 2': 20,
      'Corral 3': 10
    }
  };

  beforeEach(async () => {
    const estadisticasSpy = jasmine.createSpyObj('EstadisticasService', ['getReportes']);

    await TestBed.configureTestingModule({
      declarations: [Reportes],
      providers: [
        { provide: EstadisticasService, useValue: estadisticasSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Reportes);
    component = fixture.componentInstance;
    estadisticasService = TestBed.inject(EstadisticasService) as jasmine.SpyObj<EstadisticasService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load reportes data on init', () => {
    estadisticasService.getReportes.and.returnValue(of(mockReportesData));

    component.ngOnInit();

    expect(estadisticasService.getReportes).toHaveBeenCalled();
    expect(component.data).toEqual(mockReportesData);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading reportes', () => {
    estadisticasService.getReportes.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error cargando reportes.');
    expect(component.loading).toBeFalse();
  });

  it('should return movimientos as array', () => {
    component.data = mockReportesData;

    const movimientos = component.movimientosArray;

    expect(movimientos.length).toBe(4);
    expect(movimientos[0][0]).toBe('Compra');
    expect(movimientos[0][1]).toBe(10);
  });

  it('should return ubicaciones as array', () => {
    component.data = mockReportesData;

    const ubicaciones = component.ubicacionesArray;

    expect(ubicaciones.length).toBe(3);
    expect(ubicaciones[0][0]).toBe('Corral 1');
    expect(ubicaciones[0][1]).toBe(15);
  });

  it('should calculate total movimientos correctly', () => {
    component.data = mockReportesData;

    const total = component.totalMovimientos;

    expect(total).toBe(25);
  });

  it('should calculate total animales correctly', () => {
    component.data = mockReportesData;

    const total = component.totalAnimales;

    expect(total).toBe(45);
  });

  it('should return 0 when no movimientos', () => {
    component.data = { movimientosPorTipo: {}, animalesPorUbicacion: {} };

    expect(component.totalMovimientos).toBe(0);
  });

  it('should return 0 when no ubicaciones', () => {
    component.data = { movimientosPorTipo: {}, animalesPorUbicacion: {} };

    expect(component.totalAnimales).toBe(0);
  });
});
