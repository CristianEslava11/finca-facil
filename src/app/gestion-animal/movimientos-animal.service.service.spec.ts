import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { MovimientosAnimalService } from './movimientos-animal.service.service';
import { MovimientoAnimal } from './models/movimiento.model';
import { environment } from '../../environments/environment';

describe('MovimientosAnimalService', () => {
  let service: MovimientosAnimalService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/movimientos`;

  const mockMovimiento: MovimientoAnimal = {
    id: '1',
    tipo: 'Peso',
    fecha: '2024-01-01',
    descripcion: 'Test',
    pesoKg: 50
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(MovimientosAnimalService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get movimientos by animal id', () => {
    const mockMovimientos = [mockMovimiento];
    const mockResponse = { movimientos: mockMovimientos, total: 1 };

    service.getMovimientosByAnimal('1').subscribe(movimientos => {
      expect(movimientos).toBeDefined();
      expect(Array.isArray(movimientos)).toBeTrue();
      expect(movimientos.length).toBe(1);
      expect(movimientos).toEqual(mockMovimientos);
    });

    const req = httpMock.expectOne(`${apiUrl}/animal/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should register new movimiento', () => {
    const newMovimiento = { ...mockMovimiento };
    delete (newMovimiento as any).id;

    service.registrarMovimiento(newMovimiento).subscribe(movimiento => {
      expect(movimiento).toEqual(mockMovimiento);
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newMovimiento);
    req.flush(mockMovimiento);
  });
});
