import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ListaCliente } from './lista-cliente';
import { ClienteService, PaginatedClientesResponse } from '../cliente.service.service';
import { AlertService } from '../../shared/alert.service';

describe('ListaCliente', () => {
  let component: ListaCliente;
  let fixture: ComponentFixture<ListaCliente>;
  let clienteService: jasmine.SpyObj<ClienteService>;
  let alertService: jasmine.SpyObj<AlertService>;
  let router: Router;

  const mockResponse: PaginatedClientesResponse = {
    clientes: [
      { id: '1', nombre: 'Cliente 1', email: 'cliente1@test.com' },
      { id: '2', nombre: 'Cliente 2', telefono: '123456789' }
    ],
    total: 2,
    page: 1,
    pages: 1,
    per_page: 20
  };

  beforeEach(async () => {
    const clienteSpy = jasmine.createSpyObj('ClienteService', ['getClientes', 'eliminarCliente']);
    const alertSpy = jasmine.createSpyObj('AlertService', ['success', 'error', 'confirmDelete']);

    await TestBed.configureTestingModule({
      declarations: [ListaCliente],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: ClienteService, useValue: clienteSpy },
        { provide: AlertService, useValue: alertSpy }
      ]
    })
    .compileComponents();

    clienteService = TestBed.inject(ClienteService) as jasmine.SpyObj<ClienteService>;
    alertService = TestBed.inject(AlertService) as jasmine.SpyObj<AlertService>;
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListaCliente);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load clientes on init', () => {
    clienteService.getClientes.and.returnValue(of(mockResponse));

    component.ngOnInit();

    expect(clienteService.getClientes).toHaveBeenCalledWith(1, 20);
    expect(component.clientes.length).toBe(2);
    expect(component.totalClientes).toBe(2);
    expect(component.loading).toBeFalse();
  });

  it('should handle error when loading clientes', () => {
    clienteService.getClientes.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error cargando la lista de clientes.');
    expect(component.loading).toBeFalse();
  });

  it('should navigate to detalle', () => {
    spyOn(router, 'navigate');

    component.irDetalle('1');

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/detalle', '1']);
  });

  it('should navigate to editar', () => {
    spyOn(router, 'navigate');

    component.irEditar('1');

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/editar', '1']);
  });

  it('should delete cliente after confirmation', (done) => {
    clienteService.getClientes.and.returnValue(of(mockResponse));
    clienteService.eliminarCliente.and.returnValue(of(undefined));
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: true } as any));
    alertService.success.and.returnValue(Promise.resolve());

    component.eliminarCliente('1', 'Cliente Test');

    setTimeout(() => {
      expect(alertService.confirmDelete).toHaveBeenCalled();
      expect(clienteService.eliminarCliente).toHaveBeenCalledWith('1');
      expect(alertService.success).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should not delete cliente if not confirmed', (done) => {
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: false } as any));

    component.eliminarCliente('1', 'Cliente Test');

    setTimeout(() => {
      expect(clienteService.eliminarCliente).not.toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should handle error when deleting cliente', (done) => {
    clienteService.eliminarCliente.and.returnValue(throwError(() => new Error('Error')));
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: true } as any));

    component.eliminarCliente('1', 'Cliente Test');

    setTimeout(() => {
      expect(alertService.error).toHaveBeenCalledWith('Error al eliminar', 'No se pudo eliminar el cliente');
      done();
    }, 100);
  });

  it('should go to next page', () => {
    component.page = 1;
    component.totalPages = 5;
    clienteService.getClientes.and.returnValue(of(mockResponse));

    component.nextPage();

    expect(component.page).toBe(2);
    expect(clienteService.getClientes).toHaveBeenCalledWith(2, 20);
  });

  it('should not go to next page if on last page', () => {
    component.page = 5;
    component.totalPages = 5;
    clienteService.getClientes.and.returnValue(of(mockResponse));

    component.nextPage();

    expect(component.page).toBe(5);
    expect(clienteService.getClientes).not.toHaveBeenCalled();
  });

  it('should go to previous page', () => {
    component.page = 3;
    clienteService.getClientes.and.returnValue(of(mockResponse));

    component.prevPage();

    expect(component.page).toBe(2);
    expect(clienteService.getClientes).toHaveBeenCalledWith(2, 20);
  });

  it('should not go to previous page if on first page', () => {
    component.page = 1;
    clienteService.getClientes.and.returnValue(of(mockResponse));

    component.prevPage();

    expect(component.page).toBe(1);
    expect(clienteService.getClientes).not.toHaveBeenCalled();
  });
});