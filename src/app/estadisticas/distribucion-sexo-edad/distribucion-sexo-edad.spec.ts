import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { DistribucionSexoEdad } from './distribucion-sexo-edad';
import { EstadisticasService, SexoEdadData } from '../estadisticas.service.service';

describe('DistribucionSexoEdad', () => {
  let component: DistribucionSexoEdad;
  let fixture: ComponentFixture<DistribucionSexoEdad>;
  let estadisticasService: jasmine.SpyObj<EstadisticasService>;

  const mockSexoEdadData: SexoEdadData = {
    porSexo: {
      machos: 45,
      hembras: 55
    },
    porEdad: {
      crias: 20,
      jovenes: 30,
      adultos: 40,
      viejos: 10
    }
  };

  beforeEach(async () => {
    const estadisticasSpy = jasmine.createSpyObj('EstadisticasService', ['getSexoEdad']);

    await TestBed.configureTestingModule({
      declarations: [DistribucionSexoEdad],
      providers: [
        { provide: EstadisticasService, useValue: estadisticasSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DistribucionSexoEdad);
    component = fixture.componentInstance;
    estadisticasService = TestBed.inject(EstadisticasService) as jasmine.SpyObj<EstadisticasService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load sexo-edad data on init', () => {
    estadisticasService.getSexoEdad.and.returnValue(of(mockSexoEdadData));

    component.ngOnInit();

    expect(estadisticasService.getSexoEdad).toHaveBeenCalled();
    expect(component.data).toEqual(mockSexoEdadData);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading data', () => {
    estadisticasService.getSexoEdad.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error cargando distribución por sexo y edad.');
    expect(component.loading).toBeFalse();
  });

  it('should calculate totalSexo correctly', () => {
    component.data = mockSexoEdadData;

    expect(component.totalSexo).toBe(100);
  });

  it('should calculate totalEdad correctly', () => {
    component.data = mockSexoEdadData;

    expect(component.totalEdad).toBe(100);
  });

  it('should calculate porcentajeSexo correctly', () => {
    component.data = mockSexoEdadData;

    expect(component.porcentajeSexo(45)).toBe(45);
  });

  it('should calculate porcentajeEdad correctly', () => {
    component.data = mockSexoEdadData;

    expect(component.porcentajeEdad(30)).toBe(30);
  });

  it('should return 0 when totalSexo is 0', () => {
    component.data = { porSexo: { machos: 0, hembras: 0 }, porEdad: mockSexoEdadData.porEdad };

    expect(component.porcentajeSexo(10)).toBe(0);
  });

  it('should return 0 when totalEdad is 0', () => {
    component.data = { porSexo: mockSexoEdadData.porSexo, porEdad: { crias: 0, jovenes: 0, adultos: 0, viejos: 0 } };

    expect(component.porcentajeEdad(10)).toBe(0);
  });
});
