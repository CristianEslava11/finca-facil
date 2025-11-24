import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';

import { ListaAnimales } from './lista-animales';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo } from '../models/chivo.model';

describe('ListaAnimales', () => {
  let component: ListaAnimales;
  let fixture: ComponentFixture<ListaAnimales>;
  let gestionService: jasmine.SpyObj<GestionAnimalService>;
  let router: Router;

  const mockChivos: Chivo[] = [
    {
      id: '1',
      nombre: 'Chivo Alpha',
      sexo: 'M',
      edadMeses: 12,
      estadoProductivo: 'Normal',
      activo: true,
      vendido: false,
      ubicacion: 'Corral A',
      ultimoPesoKg: 50,
      precio: 1000
    },
    {
      id: '2',
      nombre: 'Chivo Beta',
      sexo: 'H',
      edadMeses: 8,
      estadoProductivo: 'Lactancia',
      activo: true,
      vendido: false,
      ubicacion: 'Corral B',
      ultimoPesoKg: 40,
      precio: 800
    },
    {
      id: '3',
      nombre: 'Chivo Gamma',
      sexo: 'H',
      edadMeses: 15,
      estadoProductivo: 'Gestacion',
      activo: false,
      vendido: true,
      ubicacion: 'Corral A',
      ultimoPesoKg: 45,
      precio: 1200
    }
  ];

  beforeEach(async () => {
    const gestionSpy = jasmine.createSpyObj('GestionAnimalService', ['getChivos']);

    await TestBed.configureTestingModule({
      declarations: [ListaAnimales],
      imports: [HttpClientTestingModule, RouterTestingModule, FormsModule],
      providers: [
        { provide: GestionAnimalService, useValue: gestionSpy }
      ]
    })
    .compileComponents();

    gestionService = TestBed.inject(GestionAnimalService) as jasmine.SpyObj<GestionAnimalService>;
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListaAnimales);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load chivos on init', () => {
    gestionService.getChivos.and.returnValue(of({ animales: mockChivos, total: 3, page: 1, pages: 1, per_page: 100 }));

    component.ngOnInit();

    expect(gestionService.getChivos).toHaveBeenCalledWith(1, 100);
    expect(component.chivos.length).toBe(3);
    expect(component.chivosFiltrados.length).toBe(3);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading chivos', () => {
    gestionService.getChivos.and.returnValue(throwError(() => new Error('Error de red')));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error cargando la lista de chivos.');
    expect(component.loading).toBeFalse();
  });

  it('should filter by search term', () => {
    component.chivos = mockChivos;
    component.busqueda = 'alpha';

    component.aplicarFiltros();

    expect(component.chivosFiltrados.length).toBe(1);
    expect(component.chivosFiltrados[0].nombre).toBe('Chivo Alpha');
  });

  it('should filter by sexo', () => {
    component.chivos = mockChivos;
    component.filtroSexo = 'H';

    component.aplicarFiltros();

    expect(component.chivosFiltrados.length).toBe(2);
    expect(component.chivosFiltrados.every(ch => ch.sexo === 'H')).toBeTrue();
  });

  it('should filter by estado productivo', () => {
    component.chivos = mockChivos;
    component.filtroEstado = 'Lactancia';

    component.aplicarFiltros();

    expect(component.chivosFiltrados.length).toBe(1);
    expect(component.chivosFiltrados[0].estadoProductivo).toBe('Lactancia');
  });

  it('should filter by corral', () => {
    component.chivos = mockChivos;
    component.filtroCorral = 'Corral A';

    component.aplicarFiltros();

    expect(component.chivosFiltrados.length).toBe(2);
    expect(component.chivosFiltrados.every(ch => ch.ubicacion === 'Corral A')).toBeTrue();
  });

  it('should filter by activo status', () => {
    component.chivos = mockChivos;
    component.filtroActivo = 'Activo';

    component.aplicarFiltros();

    expect(component.chivosFiltrados.length).toBe(2);
    expect(component.chivosFiltrados.every(ch => ch.activo === true)).toBeTrue();
  });

  it('should sort by nombre ascending', () => {
    component.chivos = mockChivos;
    component.ordenarPor = 'nombre';
    component.ordenDireccion = 'asc';

    component.aplicarFiltros();

    expect(component.chivosFiltrados[0].nombre).toBe('Chivo Alpha');
    expect(component.chivosFiltrados[2].nombre).toBe('Chivo Gamma');
  });

  it('should change order direction when clicking same field', () => {
    component.ordenarPor = 'nombre';
    component.ordenDireccion = 'asc';
    component.chivos = mockChivos;

    component.cambiarOrden('nombre');

    expect(component.ordenDireccion).toBe('desc');
  });

  it('should clear all filters', () => {
    component.chivos = mockChivos;
    component.busqueda = 'test';
    component.filtroSexo = 'M';

    component.limpiarFiltros();

    expect(component.busqueda).toBe('');
    expect(component.filtroSexo).toBe('Todos');
  });

  it('should navigate to detalle when irDetalle is called', () => {
    spyOn(router, 'navigate');

    component.irDetalle('123');

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/detalle', '123']);
  });

  it('should navigate to registrar when irRegistrar is called', () => {
    spyOn(router, 'navigate');

    component.irRegistrar();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/registrar']);
  });
});
