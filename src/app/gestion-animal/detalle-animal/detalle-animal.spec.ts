import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { DetalleAnimal } from './detalle-animal';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';
import { Chivo } from '../models/chivo.model';

describe('DetalleAnimal', () => {
  let component: DetalleAnimal;
  let fixture: ComponentFixture<DetalleAnimal>;
  let gestionService: jasmine.SpyObj<GestionAnimalService>;
  let alertService: jasmine.SpyObj<AlertService>;
  let router: Router;

  const mockChivo: Chivo = {
    id: '1',
    nombre: 'TestChivo',
    sexo: 'M',
    fechaNacimiento: '2023-01-01',
    edadMeses: 12,
    estadoProductivo: 'Normal',
    activo: true,
    vendido: false,
    ubicacion: 'Corral 1',
    ultimoPesoKg: 50
  };

  beforeEach(async () => {
    const gestionSpy = jasmine.createSpyObj('GestionAnimalService', ['getChivo', 'eliminarChivo']);
    const alertSpy = jasmine.createSpyObj('AlertService', ['success', 'error', 'confirmDelete', 'warning']);

    await TestBed.configureTestingModule({
      declarations: [DetalleAnimal],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: GestionAnimalService, useValue: gestionSpy },
        { provide: AlertService, useValue: alertSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (key: string) => '1'
              }
            }
          }
        }
      ]
    })
    .compileComponents();

    gestionService = TestBed.inject(GestionAnimalService) as jasmine.SpyObj<GestionAnimalService>;
    alertService = TestBed.inject(AlertService) as jasmine.SpyObj<AlertService>;
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DetalleAnimal);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load chivo on init', () => {
    gestionService.getChivo.and.returnValue(of(mockChivo));

    component.ngOnInit();

    expect(gestionService.getChivo).toHaveBeenCalledWith('1');
    expect(component.chivo).toEqual(mockChivo);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading chivo', () => {
    gestionService.getChivo.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error cargando la información del chivo.');
    expect(component.loading).toBeFalse();
  });

  it('should show error when no id provided', () => {
    const route = TestBed.inject(ActivatedRoute);
    spyOn(route.snapshot.paramMap, 'get').and.returnValue(null);

    component.ngOnInit();

    expect(component.errorMsg).toBe('ID de chivo no proporcionado.');
  });

  it('should delete chivo after confirmation', (done) => {
    component.chivo = mockChivo;
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: true } as any));
    gestionService.eliminarChivo.and.returnValue(of(undefined));
    alertService.success.and.returnValue(Promise.resolve());
    spyOn(router, 'navigate');

    component.eliminarChivo();

    setTimeout(() => {
      expect(gestionService.eliminarChivo).toHaveBeenCalledWith('1');
      done();
    }, 100);
  });

  it('should format date correctly', () => {
    const formatted = component.formatearFecha('2023-06-15');
    expect(formatted).toBeTruthy();
    expect(typeof formatted).toBe('string');
  });

  it('should return true when chivo has sufficient peso data', () => {
    component.chivo = {
      ...mockChivo,
      movimientos: [
        { id: '1', tipo: 'Peso', fecha: '2023-01-01', pesoKg: 10 },
        { id: '2', tipo: 'Peso', fecha: '2023-06-01', pesoKg: 20 }
      ]
    };

    expect(component.tieneDatosPeso()).toBeTrue();
  });

  it('should return false when chivo has insufficient peso data', () => {
    component.chivo = {
      ...mockChivo,
      movimientos: [
        { id: '1', tipo: 'Peso', fecha: '2023-01-01', pesoKg: 10 }
      ]
    };

    expect(component.tieneDatosPeso()).toBeFalse();
  });

  it('should navigate to lista when volverLista is called', () => {
    spyOn(router, 'navigate');

    component.volverLista();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/lista']);
  });

  it('should navigate to editar when editarChivo is called', () => {
    component.chivo = mockChivo;
    spyOn(router, 'navigate');

    component.editarChivo();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/editar', '1']);
  });

  it('should navigate to vender when venderChivo is called', () => {
    component.chivo = mockChivo;
    spyOn(router, 'navigate');

    component.venderChivo();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/vender', '1']);
  });

  it('should navigate to movimientos when verMovimientos is called', () => {
    component.chivo = mockChivo;
    spyOn(router, 'navigate');

    component.verMovimientos();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/movimientos', '1']);
  });
});
