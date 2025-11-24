import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { RegistrarAnimal } from './registrar-animal';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';

describe('RegistrarAnimal', () => {
  let component: RegistrarAnimal;
  let fixture: ComponentFixture<RegistrarAnimal>;
  let gestionService: jasmine.SpyObj<GestionAnimalService>;
  let alertService: jasmine.SpyObj<AlertService>;
  let router: Router;

  beforeEach(async () => {
    const gestionSpy = jasmine.createSpyObj('GestionAnimalService', ['crearChivo']);
    const alertSpy = jasmine.createSpyObj('AlertService', ['success', 'error', 'warning']);
    alertSpy.success.and.returnValue(Promise.resolve());

    await TestBed.configureTestingModule({
      declarations: [RegistrarAnimal],
      imports: [HttpClientTestingModule, RouterTestingModule, ReactiveFormsModule],
      providers: [
        { provide: GestionAnimalService, useValue: gestionSpy },
        { provide: AlertService, useValue: alertSpy }
      ]
    })
    .compileComponents();

    gestionService = TestBed.inject(GestionAnimalService) as jasmine.SpyObj<GestionAnimalService>;
    alertService = TestBed.inject(AlertService) as jasmine.SpyObj<AlertService>;
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(RegistrarAnimal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with default values', () => {
    expect(component.formChivo).toBeDefined();
    expect(component.formChivo.get('sexo')?.value).toBe('H');
    expect(component.formChivo.get('edadMeses')?.value).toBe(0);
  });

  it('should validate required fields', () => {
    expect(component.formChivo.valid).toBeFalse();
    
    component.formChivo.patchValue({
      nombre: 'Chivo Test',
      ubicacion: 'Corral 1'
    });

    expect(component.formChivo.valid).toBeTrue();
  });

  it('should not save when form is invalid', () => {
    component.formChivo.patchValue({
      nombre: '',
      ubicacion: ''
    });

    component.guardar();

    expect(gestionService.crearChivo).not.toHaveBeenCalled();
    expect(alertService.warning).toHaveBeenCalled();
  });

  it('should save chivo when form is valid', (done) => {
    const mockChivo = { id: '1', nombre: 'Test', sexo: 'M', edadMeses: 12, ubicacion: 'Corral 1' };
    gestionService.crearChivo.and.returnValue(of(mockChivo as any));

    component.formChivo.patchValue({
      nombre: 'Test',
      sexo: 'M',
      edadMeses: 12,
      ubicacion: 'Corral 1'
    });

    component.guardar();
    
    setTimeout(() => {
      expect(gestionService.crearChivo).toHaveBeenCalled();
      expect(alertService.success).toHaveBeenCalled();
      expect(component.loading).toBeFalse();
      done();
    }, 100);
  });

  it('should handle error when saving chivo', (done) => {
    const error = { error: { error: 'Error de validación' } };
    gestionService.crearChivo.and.returnValue(throwError(() => error));

    component.formChivo.patchValue({
      nombre: 'Test',
      ubicacion: 'Corral 1'
    });

    component.guardar();

    setTimeout(() => {
      expect(component.loading).toBeFalse();
      expect(alertService.error).toHaveBeenCalled();
      done();
    }, 100);
  });
});
