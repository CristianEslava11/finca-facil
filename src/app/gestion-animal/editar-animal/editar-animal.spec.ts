import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { EditarAnimal } from './editar-animal';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';

describe('EditarAnimal', () => {
    let component: EditarAnimal;
    let fixture: ComponentFixture<EditarAnimal>;
    let mockGestionService: any;
    let mockAlertService: any;
    let mockActivatedRoute: any;

    beforeEach(async () => {
        mockGestionService = jasmine.createSpyObj('GestionAnimalService', ['getChivo', 'actualizarChivo', 'registrarMovimiento']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['success', 'error', 'warning']);
        mockActivatedRoute = {
            snapshot: {
                paramMap: {
                    get: () => '1'
                }
            }
        };

        // Mock default responses
        mockGestionService.getChivo.and.returnValue(of({
            id: '1',
            nombre: 'Chivo Test',
            sexo: 'M',
            edadMeses: 12,
            ultimoPesoKg: 30,
            precio: 100000,
            estadoProductivo: 'Normal',
            ubicacion: 'Corral'
        }));
        mockGestionService.actualizarChivo.and.returnValue(of({}));
        mockGestionService.registrarMovimiento.and.returnValue(of({}));
        mockAlertService.success.and.returnValue(Promise.resolve());

        await TestBed.configureTestingModule({
            declarations: [EditarAnimal],
            imports: [ReactiveFormsModule, RouterTestingModule],
            providers: [
                { provide: GestionAnimalService, useValue: mockGestionService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: ActivatedRoute, useValue: mockActivatedRoute }
            ]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(EditarAnimal);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should load chivo data on init', () => {
        expect(mockGestionService.getChivo).toHaveBeenCalledWith('1');
        expect(component.formChivo.get('nombre')?.value).toBe('Chivo Test');
        expect(component.pesoOriginal).toBe(30);
    });

    it('should handle error when loading chivo', () => {
        mockGestionService.getChivo.and.returnValue(throwError(() => new Error('Error')));
        component.cargarChivo();
        expect(mockAlertService.error).toHaveBeenCalled();
    });

    it('should show warning if form is invalid on save', () => {
        component.formChivo.patchValue({ nombre: '' }); // Invalid
        component.guardar();
        expect(mockAlertService.warning).toHaveBeenCalled();
        expect(mockGestionService.actualizarChivo).not.toHaveBeenCalled();
    });

    it('should update chivo without weight change', () => {
        component.guardar();
        expect(mockGestionService.actualizarChivo).toHaveBeenCalled();
        expect(mockGestionService.registrarMovimiento).not.toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalled();
    });

    it('should update chivo AND register weight movement if weight changed', () => {
        component.formChivo.patchValue({ ultimoPesoKg: 35 }); // Changed from 30
        component.guardar();
        expect(mockGestionService.actualizarChivo).toHaveBeenCalled();
        expect(mockGestionService.registrarMovimiento).toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalled();
    });

    it('should handle error on update', () => {
        mockGestionService.actualizarChivo.and.returnValue(throwError(() => ({ error: { error: 'Error backend' } })));
        component.guardar();
        expect(mockAlertService.error).toHaveBeenCalledWith('Error al actualizar', 'Error backend');
    });

    it('should handle error on weight movement registration but still finish', () => {
        component.formChivo.patchValue({ ultimoPesoKg: 35 });
        mockGestionService.registrarMovimiento.and.returnValue(throwError(() => new Error('Error')));

        component.guardar();

        expect(mockGestionService.actualizarChivo).toHaveBeenCalled();
        expect(mockGestionService.registrarMovimiento).toHaveBeenCalled();
        // Should still call success because the main update worked
        expect(mockAlertService.success).toHaveBeenCalled();
    });
});
