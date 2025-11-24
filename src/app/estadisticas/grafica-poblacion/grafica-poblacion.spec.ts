import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { GraficaPoblacion } from './grafica-poblacion';
import { EstadisticasService, PoblacionData } from '../estadisticas.service.service';

describe('GraficaPoblacion', () => {
  let component: GraficaPoblacion;
  let fixture: ComponentFixture<GraficaPoblacion>;
  let estadisticasService: jasmine.SpyObj<EstadisticasService>;

  const mockPoblacion: PoblacionData = {
    porEstadoProductivo: {
      'Normal': 30,
      'Lactancia': 20,
      'Gestacion': 15,
      'Inactivo': 35
    },
    totalActivos: 100
  };

  beforeEach(async () => {
    const estadisticasSpy = jasmine.createSpyObj('EstadisticasService', ['getPoblacion']);

    await TestBed.configureTestingModule({
      declarations: [GraficaPoblacion],
      providers: [
        { provide: EstadisticasService, useValue: estadisticasSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GraficaPoblacion);
    component = fixture.componentInstance;
    estadisticasService = TestBed.inject(EstadisticasService) as jasmine.SpyObj<EstadisticasService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load population data on init', () => {
    estadisticasService.getPoblacion.and.returnValue(of(mockPoblacion));

    component.ngOnInit();

    expect(estadisticasService.getPoblacion).toHaveBeenCalled();
    expect(component.poblacion).toEqual(mockPoblacion);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading population', () => {
    estadisticasService.getPoblacion.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error al cargar datos de población');
    expect(component.loading).toBeFalse();
  });

  it('should process data into estadosProductivos array', () => {
    estadisticasService.getPoblacion.and.returnValue(of(mockPoblacion));

    component.ngOnInit();

    expect(component.estadosProductivos.length).toBe(4);
    expect(component.estadosProductivos[0].key).toBe('Normal');
    expect(component.estadosProductivos[0].value).toBe(30);
  });

  it('should calculate total correctly', () => {
    component.estadosProductivos = [
      { key: 'Activo', value: 30 },
      { key: 'Lactancia', value: 20 }
    ];

    const total = component.getTotal();

    expect(total).toBe(50);
  });

  it('should calculate percentage correctly', () => {
    component.estadosProductivos = [
      { key: 'Activo', value: 30 },
      { key: 'Lactancia', value: 20 }
    ];

    const porcentaje = component.getPorcentaje(30);

    expect(porcentaje).toBe(60);
  });

  it('should return 0 percentage when total is 0', () => {
    component.estadosProductivos = [];

    const porcentaje = component.getPorcentaje(10);

    expect(porcentaje).toBe(0);
  });

  it('should return color class based on index', () => {
    expect(component.getColorClass(0)).toBe('primary');
    expect(component.getColorClass(1)).toBe('success');
    expect(component.getColorClass(6)).toBe('primary'); // Ciclo
  });
});
