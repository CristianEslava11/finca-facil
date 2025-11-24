import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { GestionAnimalService, PaginatedResponse } from './gestion-animal.service.service';
import { Chivo } from './models/chivo.model';
import { environment } from '../../environments/environment';

describe('GestionAnimalService', () => {
  let service: GestionAnimalService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/animales`;

  const mockChivo: Chivo = {
    id: '1',
    nombre: 'TestChivo',
    sexo: 'M',
    fechaNacimiento: '2023-01-01',
    edadMeses: 12,
    estadoProductivo: 'Normal',
    activo: true,
    vendido: false,
    ubicacion: 'Corral 1'
  };

  const mockPaginatedResponse: PaginatedResponse<Chivo> = {
    animales: [mockChivo],
    total: 1,
    page: 1,
    pages: 1,
    per_page: 20
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(GestionAnimalService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get paginated chivos', () => {
    service.getChivos(1, 20).subscribe(response => {
      expect(response).toEqual(mockPaginatedResponse);
      expect(response.animales.length).toBe(1);
    });

    const req = httpMock.expectOne(`${apiUrl}?page=1&per_page=20`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPaginatedResponse);
  });

  it('should get all chivos without pagination', () => {
    service.getTodosLosChivos().subscribe(chivos => {
      expect(chivos).toEqual([mockChivo]);
      expect(chivos.length).toBe(1);
    });

    const req = httpMock.expectOne(`${apiUrl}?per_page=1000`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPaginatedResponse);
  });

  it('should get chivo by id', () => {
    service.getChivo('1').subscribe(chivo => {
      expect(chivo).toEqual(mockChivo);
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockChivo);
  });

  it('should create new chivo', () => {
    const newChivo = { ...mockChivo };
    delete (newChivo as any).id;

    service.crearChivo(newChivo).subscribe(chivo => {
      expect(chivo).toEqual(mockChivo);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newChivo);
    req.flush(mockChivo);
  });

  it('should update chivo', () => {
    const updates = { nombre: 'Updated' };

    service.actualizarChivo('1', updates).subscribe(chivo => {
      expect(chivo.nombre).toBe('Updated');
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updates);
    req.flush({ ...mockChivo, nombre: 'Updated' });
  });

  it('should delete chivo', () => {
    service.eliminarChivo('1').subscribe(response => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'Deleted' });
  });

  it('should sell a chivo', () => {
    const ventaData = { precio: 100000, fecha: '2023-11-23' };

    service.venderChivo('1', ventaData).subscribe(chivo => {
      expect(chivo).toBeTruthy();
    });

    const req = httpMock.expectOne(`${apiUrl}/1/vender`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(ventaData);
    req.flush(mockChivo);
  });

  it('should buy animals', () => {
    const compraData = { animales: [mockChivo] };

    service.comprarAnimales(compraData).subscribe(response => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne(`${apiUrl}/compra-multiple`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(compraData);
    req.flush({ message: 'Compra exitosa' });
  });

  it('should register a movement', () => {
    const movimientoData = { tipo: 'Muerte', fecha: '2023-11-23' };

    service.registrarMovimiento('1', movimientoData).subscribe(response => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne(`${apiUrl}/1/movimiento`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(movimientoData);
    req.flush({ message: 'Movimiento registrado' });
  });
});
