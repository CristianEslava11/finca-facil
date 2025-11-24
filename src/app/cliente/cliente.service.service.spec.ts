import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ClienteService, Cliente, PaginatedClientesResponse } from './cliente.service.service';
import { environment } from '../../environments/environment';

describe('ClienteService', () => {
  let service: ClienteService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/clientes`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ClienteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get paginated clientes', () => {
    const mockResponse: PaginatedClientesResponse = {
      clientes: [
        { id: '1', nombre: 'Cliente 1', email: 'cliente1@test.com', telefono: '123456789' },
        { id: '2', nombre: 'Cliente 2', email: 'cliente2@test.com' }
      ],
      total: 2,
      page: 1,
      pages: 1,
      per_page: 20
    };

    service.getClientes(1, 20).subscribe(response => {
      expect(response).toEqual(mockResponse);
      expect(response.clientes.length).toBe(2);
    });

    const req = httpMock.expectOne(req => req.url === apiUrl && req.params.has('page'));
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('per_page')).toBe('20');
    req.flush(mockResponse);
  });

  it('should get cliente by id', () => {
    const mockCliente: Cliente = {
      id: '1',
      nombre: 'Cliente Test',
      email: 'test@test.com',
      telefono: '123456789',
      direccion: 'Calle Test 123'
    };

    service.getCliente('1').subscribe(cliente => {
      expect(cliente).toEqual(mockCliente);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCliente);
  });

  it('should create new cliente', () => {
    const newCliente: Partial<Cliente> = {
      nombre: 'Nuevo Cliente',
      email: 'nuevo@test.com',
      telefono: '987654321'
    };
    const mockResponse: Cliente = {
      id: '3',
      ...newCliente
    } as Cliente;

    service.crearCliente(newCliente).subscribe(cliente => {
      expect(cliente).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newCliente);
    req.flush(mockResponse);
  });

  it('should update cliente', () => {
    const updateData: Partial<Cliente> = {
      nombre: 'Cliente Actualizado',
      telefono: '555555555'
    };
    const mockResponse: Cliente = {
      id: '1',
      nombre: 'Cliente Actualizado',
      email: 'cliente@test.com',
      telefono: '555555555'
    };

    service.actualizarCliente('1', updateData).subscribe(cliente => {
      expect(cliente).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush(mockResponse);
  });

  it('should delete cliente', () => {
    service.eliminarCliente('1').subscribe(response => {
      expect(response).toBeNull();
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
