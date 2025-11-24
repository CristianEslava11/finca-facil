import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';

import { LayoutComponent } from './layout';
import { AutenticacionService } from '../../autenticacion/autenticacion-service.service';

describe('LayoutComponent', () => {
  let component: LayoutComponent;
  let fixture: ComponentFixture<LayoutComponent>;
  let authService: jasmine.SpyObj<AutenticacionService>;
  let router: Router;

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AutenticacionService', ['logout']);

    await TestBed.configureTestingModule({
      declarations: [LayoutComponent],
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [
        { provide: AutenticacionService, useValue: authSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LayoutComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AutenticacionService) as jasmine.SpyObj<AutenticacionService>;
    router = TestBed.inject(Router);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load user name from localStorage on init', () => {
    localStorage.setItem('user', JSON.stringify({ name: 'Test User' }));
    
    component.ngOnInit();

    expect(component.usuarioNombre).toBe('Test User');
  });

  it('should load user email if name not available', () => {
    localStorage.setItem('user', JSON.stringify({ email: 'test@test.com' }));
    
    component.ngOnInit();

    expect(component.usuarioNombre).toBe('test@test.com');
  });

  it('should set default username if no user data in localStorage', () => {
    component.ngOnInit();

    expect(component.usuarioNombre).toBe('Usuario');
  });

  it('should handle invalid JSON in localStorage', () => {
    localStorage.setItem('user', 'invalid-json');
    
    component.ngOnInit();

    expect(component.usuarioNombre).toBe('Usuario');
  });

  it('should logout and navigate to login', () => {
    spyOn(router, 'navigate');

    component.logout();

    expect(authService.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/autenticacion/login']);
  });
});
