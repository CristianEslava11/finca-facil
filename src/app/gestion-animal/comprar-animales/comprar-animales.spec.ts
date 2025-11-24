import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { ComprarAnimalesComponent } from './comprar-animales';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { ClienteService } from '../../cliente/cliente.service.service';
import { AlertService } from '../../shared/alert.service';

describe('ComprarAnimalesComponent', () => {
    let component: ComprarAnimalesComponent;
    let fixture: ComponentFixture<ComprarAnimalesComponent>;
    let mockGestionService: any;
    let mockClienteService: any;
    let mockAlertService: any;

    beforeEach(async () => {
        mockGestionService = jasmine.createSpyObj('GestionAnimalService', ['comprarAnimales']);
        mockClienteService = jasmine.createSpyObj('ClienteService', ['getClientes']);
        mockAlertService = jasmine.createSpyObj('AlertService', ['success', 'error', 'warning']);

        // Mock responses
        mockClienteService.getClientes.and.returnValue(of({ clientes: [] }));
        mockAlertService.success.and.returnValue(Promise.resolve());

        await TestBed.configureTestingModule({
            declarations: [ComprarAnimalesComponent],
            imports: [ReactiveFormsModule, RouterTestingModule],
            providers: [
                { provide: GestionAnimalService, useValue: mockGestionService },
                { provide: ClienteService, useValue: mockClienteService },
                { provide: AlertService, useValue: mockAlertService }
            ]
        })
            .compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ComprarAnimalesComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize form with one chivo', () => {
        expect(component.formularioCompra).toBeDefined();
        expect(component.chivosArray.length).toBe(1);
    });

    it('should add a chivo to the form', () => {
        component.agregarChivo();
        expect(component.chivosArray.length).toBe(2);
    });

    it('should remove a chivo from the form', () => {
        component.agregarChivo(); // Now 2
        component.eliminarChivo(1);
        expect(component.chivosArray.length).toBe(1);
    });

    it('should not remove the last chivo', () => {
        component.eliminarChivo(0);
        expect(component.chivosArray.length).toBe(1);
    });

    it('should calculate total cost correctly', () => {
        const chivoGroup = component.chivosArray.at(0);
        chivoGroup.patchValue({ precioCompra: 50000 });

        component.agregarChivo();
        const chivoGroup2 = component.chivosArray.at(1);
        chivoGroup2.patchValue({ precioCompra: 30000 });

        expect(component.calcularTotalGasto()).toBe(80000);
    });

    it('should show warning if form is invalid on submit', () => {
        component.registrarCompra();
        expect(mockAlertService.warning).toHaveBeenCalled();
        expect(mockGestionService.comprarAnimales).not.toHaveBeenCalled();
    });

    it('should call service on valid submit', () => {
        // Fill form
        const chivoGroup = component.chivosArray.at(0);
        chivoGroup.patchValue({
            nombre: 'Chivo Test',
            sexo: 'M',
            edadMeses: 12,
            precioCompra: 100000,
            ultimoPesoKg: 30
        });

        mockGestionService.comprarAnimales.and.returnValue(of({ animales: [{}], totalGastado: 100000 }));

        component.registrarCompra();

        expect(mockGestionService.comprarAnimales).toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalled();
    });

    it('should handle error on submit', () => {
        // Fill form
        const chivoGroup = component.chivosArray.at(0);
        chivoGroup.patchValue({
            nombre: 'Chivo Test',
            sexo: 'M',
            edadMeses: 12,
            precioCompra: 100000,
            ultimoPesoKg: 30
        });

        mockGestionService.comprarAnimales.and.returnValue(throwError(() => ({ error: { error: 'Error backend' } })));

        component.registrarCompra();

        expect(mockGestionService.comprarAnimales).toHaveBeenCalled();
        expect(mockAlertService.error).toHaveBeenCalledWith('Error en la compra', 'Error backend');
    });
});
