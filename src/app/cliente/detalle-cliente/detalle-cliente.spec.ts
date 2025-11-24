import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { DetalleCliente } from './detalle-cliente';
import { ClienteService, Cliente } from '../cliente.service.service';
import { GestionAnimalService } from '../../gestion-animal/gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';
import { Chivo } from '../../gestion-animal/models/chivo.model';

describe('DetalleCliente', () => {
  let component: DetalleCliente;
  let fixture: ComponentFixture<DetalleCliente>;
  let clienteService: jasmine.SpyObj<ClienteService>;
  let gestionService: jasmine.SpyObj<GestionAnimalService>;
  let router: jasmine.SpyObj<Router>;
  let alertService: jasmine.SpyObj<AlertService>;

  const mockCliente: Cliente = {
    id: '1',
    nombre: 'Cliente Test',
    email: 'test@test.com',
    telefono: '123456789',
    direccion: 'Calle Test'
  };

  const mockChivos: Chivo[] = [
    {
      id: '1',
      nombre: 'Chivo 1',
      sexo: 'M',
      edadMeses: 12,
      estadoProductivo: 'Normal',
      activo: false,
      vendido: true,
      ubicacion: 'C1',
      fechaNacimiento: '2023-01-01',
      ultimoPesoKg: 45,
      clienteVenta: '1',
      precioVenta: 500
    },
    {
      id: '2',
      nombre: 'Chivo 2',
      sexo: 'H',
      edadMeses: 10,
      estadoProductivo: 'Normal',
      activo: true,
      vendido: false,
      ubicacion: 'C2',
      fechaNacimiento: '2023-02-01',
      ultimoPesoKg: 40,
      proveedorId: '1',
      precioCompra: 300
    }
  ];

  beforeEach(async () => {
    const clienteSpy = jasmine.createSpyObj('ClienteService', ['getCliente', 'eliminarCliente']);
    const gestionSpy = jasmine.createSpyObj('GestionAnimalService', ['getTodosLosChivos']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const alertSpy = jasmine.createSpyObj('AlertService', ['error', 'success', 'confirmDelete']);

    await TestBed.configureTestingModule({
      declarations: [DetalleCliente],
      providers: [
        { provide: ClienteService, useValue: clienteSpy },
        { provide: GestionAnimalService, useValue: gestionSpy },
        { provide: Router, useValue: routerSpy },
        { provide: AlertService, useValue: alertSpy },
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

    fixture = TestBed.createComponent(DetalleCliente);
    component = fixture.componentInstance;
    clienteService = TestBed.inject(ClienteService) as jasmine.SpyObj<ClienteService>;
    gestionService = TestBed.inject(GestionAnimalService) as jasmine.SpyObj<GestionAnimalService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    alertService = TestBed.inject(AlertService) as jasmine.SpyObj<AlertService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load cliente and chivos on init', () => {
    clienteService.getCliente.and.returnValue(of(mockCliente));
    gestionService.getTodosLosChivos.and.returnValue(of(mockChivos));

    component.ngOnInit();

    expect(clienteService.getCliente).toHaveBeenCalledWith('1');
    expect(gestionService.getTodosLosChivos).toHaveBeenCalled();
    expect(component.cliente).toEqual(mockCliente);
    expect(component.chivosVendidos.length).toBe(1);
    expect(component.chivosComprados.length).toBe(1);
  });

  it('should handle error when loading cliente', () => {
    clienteService.getCliente.and.returnValue(throwError(() => new Error('Error')));
    gestionService.getTodosLosChivos.and.returnValue(of([]));

    component.ngOnInit();

    expect(component.errorMsg).toBe('Error cargando información del cliente.');
  });

  it('should navigate to editar when irEditar is called', () => {
    component.clienteId = '1';

    component.irEditar();

    expect(router.navigate).toHaveBeenCalledWith(['/cliente/editar', '1']);
  });

  it('should navigate back when volver is called', () => {
    component.volver();

    expect(router.navigate).toHaveBeenCalledWith(['/cliente']);
  });

  it('should navigate to chivo detail when verDetalleChivo is called', () => {
    component.verDetalleChivo('123');

    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal/detalle', '123']);
  });

  it('should calculate total vendido correctly', () => {
    component.chivosVendidos = mockChivos.filter(c => c.vendido);

    const total = component.calcularTotalVendido();

    expect(total).toBe(500);
  });

  it('should calculate total comprado correctly', () => {
    component.chivosComprados = mockChivos.filter(c => c.proveedorId);

    const total = component.calcularTotalComprado();

    expect(total).toBe(300);
  });

  it('should handle error when loading chivos', () => {
    clienteService.getCliente.and.returnValue(of(mockCliente));
    gestionService.getTodosLosChivos.and.returnValue(throwError(() => new Error('Error')));

    component.ngOnInit();

    expect(component.loadingChivos).toBeFalse();
  });

  it('should not load data if no clienteId', () => {
    const route = TestBed.inject(ActivatedRoute);
    spyOn(route.snapshot.paramMap, 'get').and.returnValue(null);

    component.ngOnInit();

    expect(clienteService.getCliente).not.toHaveBeenCalled();
    expect(gestionService.getTodosLosChivos).not.toHaveBeenCalled();
  });

  it('should delete cliente after confirmation', (done) => {
    component.cliente = mockCliente;
    component.clienteId = '1';
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: true } as any));
    clienteService.eliminarCliente.and.returnValue(of(undefined));
    alertService.success.and.returnValue(Promise.resolve());

    component.eliminar();

    setTimeout(() => {
      expect(alertService.confirmDelete).toHaveBeenCalled();
      expect(clienteService.eliminarCliente).toHaveBeenCalledWith('1');
      expect(alertService.success).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should not delete cliente if not confirmed', (done) => {
    component.cliente = mockCliente;
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: false } as any));

    component.eliminar();

    setTimeout(() => {
      expect(clienteService.eliminarCliente).not.toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should handle error when deleting cliente', (done) => {
    component.cliente = mockCliente;
    component.clienteId = '1';
    alertService.confirmDelete.and.returnValue(Promise.resolve({ isConfirmed: true } as any));
    clienteService.eliminarCliente.and.returnValue(throwError(() => new Error('Error')));

    component.eliminar();

    setTimeout(() => {
      expect(alertService.error).toHaveBeenCalledWith('Error al eliminar', 'No se pudo eliminar el cliente');
      done();
    }, 100);
  });

  it('should not delete if no cliente', () => {
    component.cliente = null;

    component.eliminar();

    expect(alertService.confirmDelete).not.toHaveBeenCalled();
  });
});
