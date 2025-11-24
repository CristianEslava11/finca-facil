import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Dashboard } from './dashboard';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo } from '../models/chivo.model';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let gestionService: jasmine.SpyObj<GestionAnimalService>;
  let router: Router;

  const mockChivos: Chivo[] = [
    {
      id: '1',
      nombre: 'Chivo1',
      sexo: 'M',
      edadMeses: 12,
      estadoProductivo: 'Lactancia',
      activo: true,
      vendido: false,
      ubicacion: 'Corral 1',
      fechaNacimiento: '2023-01-01',
      ultimoPesoKg: 50
    },
    {
      id: '2',
      nombre: 'Chivo2',
      sexo: 'H',
      edadMeses: 11,
      estadoProductivo: 'Gestacion',
      activo: true,
      vendido: false,
      ubicacion: 'Corral 2',
      fechaNacimiento: '2023-02-01',
      ultimoPesoKg: 45
    },
    {
      id: '3',
      nombre: 'Chivo3',
      sexo: 'M',
      edadMeses: 24,
      estadoProductivo: 'Normal',
      activo: false,
      vendido: true,
      ubicacion: 'Corral 1',
      fechaNacimiento: '2022-01-01',
      ultimoPesoKg: 60
    }
  ];

  beforeEach(async () => {
    const gestionSpy = jasmine.createSpyObj('GestionAnimalService', ['getTodosLosChivos']);

    await TestBed.configureTestingModule({
      declarations: [Dashboard],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: GestionAnimalService, useValue: gestionSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    gestionService = TestBed.inject(GestionAnimalService) as jasmine.SpyObj<GestionAnimalService>;
    router = TestBed.inject(Router);
    
    gestionService.getTodosLosChivos.and.returnValue(of(mockChivos));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load chivos on init', () => {
    fixture.detectChanges();

    expect(gestionService.getTodosLosChivos).toHaveBeenCalled();
    expect(component.chivos.length).toBe(3);
    expect(component.loading).toBeFalse();
  });

  it('should calculate stats correctly', () => {
    fixture.detectChanges();

    expect(component.stats.total).toBe(3);
    expect(component.stats.machos).toBe(2);
    expect(component.stats.hembras).toBe(1);
    expect(component.stats.lactancia).toBe(1);
    expect(component.stats.gestacion).toBe(1);
    expect(component.stats.vendidos).toBe(1);
    expect(component.stats.activos).toBe(2);
  });

  it('should handle error when loading chivos', () => {
    gestionService.getTodosLosChivos.and.returnValue(throwError(() => new Error('Error')));
    
    fixture.detectChanges();

    expect(component.errorMsg).toBe('Error cargando información de los chivos.');
    expect(component.loading).toBeFalse();
  });

  it('should navigate to lista when irListaChivos is called', () => {
    spyOn(router, 'navigate');
    
    component.irListaChivos();

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/lista']);
  });

  it('should handle empty chivos array', () => {
    gestionService.getTodosLosChivos.and.returnValue(of([]));
    
    fixture.detectChanges();

    expect(component.chivos.length).toBe(0);
    expect(component.stats.total).toBe(0);
    expect(component.stats.machos).toBe(0);
  });
});
