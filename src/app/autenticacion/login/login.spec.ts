import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Login } from './login';
import { AutenticacionService } from '../autenticacion-service.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let authService: jasmine.SpyObj<AutenticacionService>;
  let router: Router;

  beforeEach(async () => {
    const authSpy = jasmine.createSpyObj('AutenticacionService', ['login']);

    await TestBed.configureTestingModule({
      declarations: [Login],
      imports: [HttpClientTestingModule, RouterTestingModule, ReactiveFormsModule],
      providers: [
        { provide: AutenticacionService, useValue: authSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    authService = TestBed.inject(AutenticacionService) as jasmine.SpyObj<AutenticacionService>;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty values', () => {
    expect(component.formLogin.get('email')?.value).toBe('');
    expect(component.formLogin.get('password')?.value).toBe('');
  });

  it('should validate email field as required', () => {
    const emailControl = component.formLogin.get('email');
    expect(emailControl?.hasError('required')).toBeTrue();
  });

  it('should validate email format', () => {
    const emailControl = component.formLogin.get('email');
    emailControl?.setValue('invalid-email');
    expect(emailControl?.hasError('email')).toBeTrue();
  });

  it('should not call login service if form is invalid', () => {
    component.login();
    expect(authService.login).not.toHaveBeenCalled();
  });

  it('should call login service and navigate on success', () => {
    authService.login.and.returnValue(of({ token: 'test-token', user: {} }));
    spyOn(router, 'navigate');

    component.formLogin.setValue({
      email: 'test@test.com',
      password: 'password123'
    });

    component.login();

    expect(authService.login).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/gestion-animal']);
    expect(component.loading).toBeFalse();
  });

  it('should show error message on login failure', () => {
    authService.login.and.returnValue(throwError(() => ({ error: { message: 'Invalid credentials' } })));

    component.formLogin.setValue({
      email: 'test@test.com',
      password: 'wrongpassword'
    });

    component.login();

    expect(component.errorMsg).toBe('Invalid credentials');
    expect(component.loading).toBeFalse();
  });

  it('should show default error message if no error message provided', () => {
    authService.login.and.returnValue(throwError(() => ({})));

    component.formLogin.setValue({
      email: 'test@test.com',
      password: 'password'
    });

    component.login();

    expect(component.errorMsg).toBe('Credenciales incorrectas o error en el servidor.');
  });
});
