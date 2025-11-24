import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { EditarCliente } from './editar-cliente';
import { ClienteService, Cliente } from '../cliente.service.service';
import { AlertService } from '../../shared/alert.service';

describe('EditarCliente', () => {
  let component: EditarCliente;
  let fixture: ComponentFixture<EditarCliente>;
  let clienteService: jasmine.SpyObj<ClienteService>;
  let alertService: jasmine.SpyObj<AlertService>;
  let router: jasmine.SpyObj<Router>;

  const mockCliente: Cliente = {
    id: '1',
    nombre: 'Cliente Test',
    email: 'test@test.com',
    telefono: '123456789',
    direccion: 'Calle Test'
  };

  beforeEach(async () => {
    const clienteSpy = jasmine.createSpyObj('ClienteService', ['getCliente', 'actualizarCliente']);
    const alertSpy = jasmine.createSpyObj('AlertService', ['error', 'success', 'warning']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      declarations: [EditarCliente],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: ClienteService, useValue: clienteSpy },
        { provide: AlertService, useValue: alertSpy },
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

    fixture = TestBed.createComponent(EditarCliente);
    component = fixture.componentInstance;
    clienteService = TestBed.inject(ClienteService) as jasmine.SpyObj<ClienteService>;
    alertService = TestBed.inject(AlertService) as jasmine.SpyObj<AlertService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.clienteForm.get('nombre')?.value).toBe('');
    expect(component.clienteForm.get('email')?.value).toBe('');
  });

  it('should load cliente data on init', () => {
    clienteService.getCliente.and.returnValue(of(mockCliente));

    component.ngOnInit();

    expect(clienteService.getCliente).toHaveBeenCalledWith('1');
    expect(component.clienteForm.get('nombre')?.value).toBe('Cliente Test');
    expect(component.clienteForm.get('email')?.value).toBe('test@test.com');
  });

  it('should handle error when loading cliente', () => {
    clienteService.getCliente.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(alertService.error).toHaveBeenCalled();
  });

  it('should show warning if form is invalid on save', () => {
    component.clienteForm.patchValue({ nombre: '' });

    component.guardarCambios();

    expect(alertService.warning).toHaveBeenCalled();
    expect(clienteService.actualizarCliente).not.toHaveBeenCalled();
  });

  it('should save cliente successfully', (done) => {
    component.clienteForm.patchValue(mockCliente);
    component.clienteId = '1';
    clienteService.actualizarCliente.and.returnValue(of(mockCliente));
    alertService.success.and.returnValue(Promise.resolve());

    component.guardarCambios();

    expect(clienteService.actualizarCliente).toHaveBeenCalled();
    setTimeout(() => {
      expect(alertService.success).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should handle error when saving cliente', () => {
    component.clienteForm.patchValue(mockCliente);
    clienteService.actualizarCliente.and.returnValue(throwError(() => ({ error: { error: 'Error test' } })));

    component.guardarCambios();

    expect(alertService.error).toHaveBeenCalled();
  });

  it('should navigate back when cancelar is called', () => {
    component.clienteId = '1';

    component.cancelar();

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/detalle', '1']);
  });
});
