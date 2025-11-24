import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { MovimientosAnimal } from './movimientos-animal';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo } from '../models/chivo.model';
import { MovimientoAnimal, TipoMovimiento } from '../models/movimiento.model';

describe('MovimientosAnimal', () => {
  let component: MovimientosAnimal;
  let fixture: ComponentFixture<MovimientosAnimal>;
  let gestionService: jasmine.SpyObj<GestionAnimalService>;
  let router: jasmine.SpyObj<Router>;

  const mockChivo: Chivo = {
    id: '1',
    nombre: 'Chivo Test',
    sexo: 'M',
    edadMeses: 12,
    estadoProductivo: 'Normal',
    activo: true,
    vendido: false,
    ubicacion: 'C1',
    fechaNacimiento: '2023-01-01',
    ultimoPesoKg: 45,
    movimientos: [
      {
        id: '1',
        tipo: 'Compra' as TipoMovimiento,
        fecha: '2023-01-15T10:00:00Z',
        descripcion: 'Compra inicial'
      },
      {
        id: '2',
        tipo: 'Peso' as TipoMovimiento,
        fecha: '2023-06-20T14:30:00Z',
        descripcion: 'Pesaje rutinario',
        pesoKg: 45
      }
    ]
  };

  beforeEach(async () => {
    const gestionSpy = jasmine.createSpyObj('GestionAnimalService', ['getChivo']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [MovimientosAnimal],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: GestionAnimalService, useValue: gestionSpy },
        { provide: Router, useValue: routerSpy },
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

    fixture = TestBed.createComponent(MovimientosAnimal);
    component = fixture.componentInstance;
    gestionService = TestBed.inject(GestionAnimalService) as jasmine.SpyObj<GestionAnimalService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load chivo and sort movements by date descending on init', () => {
    gestionService.getChivo.and.returnValue(of(mockChivo));

    component.ngOnInit();

    expect(gestionService.getChivo).toHaveBeenCalledWith('1');
    expect(component.chivo).toEqual(mockChivo);
    expect(component.movimientos.length).toBe(2);
    expect(component.movimientos[0].tipo).toBe('Peso'); // Más reciente primero
    expect(component.loading).toBeFalse();
  });

  it('should navigate to gestion-animal if no id provided', () => {
    const route = TestBed.inject(ActivatedRoute);
    spyOn(route.snapshot.paramMap, 'get').and.returnValue(null);

    component.ngOnInit();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal']);
  });

  it('should handle error when loading chivo', () => {
    gestionService.getChivo.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.loading).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal']);
  });

  it('should navigate back to detalle when volver() is called with chivo id', () => {
    component.chivo = mockChivo;

    component.volver();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/detalle', '1']);
  });

  it('should navigate to gestion-animal when volver() is called without chivo', () => {
    component.chivo = undefined;

    component.volver();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal']);
  });

  it('should return correct icon for each movement type', () => {
    expect(component.getTipoIcon('Compra')).toBe('🛒');
    expect(component.getTipoIcon('Nacimiento')).toBe('🐣');
    expect(component.getTipoIcon('Venta')).toBe('💰');
    expect(component.getTipoIcon('Muerte')).toBe('💀');
    expect(component.getTipoIcon('Peso')).toBe('⚖️');
  });

  it('should return correct CSS class for each movement type', () => {
    expect(component.getTipoClass('Compra')).toBe('marker-compra');
    expect(component.getTipoClass('Nacimiento')).toBe('marker-nacimiento');
    expect(component.getTipoClass('Venta')).toBe('marker-venta');
    expect(component.getTipoClass('Muerte')).toBe('marker-muerte');
  });

  it('should format date correctly', () => {
    const formatted = component.formatearFecha('2023-06-15T10:30:00Z');
    expect(formatted).toContain('2023');
  });

  it('should return "Sin fecha" for empty date', () => {
    expect(component.formatearFecha('')).toBe('Sin fecha');
  });
});
