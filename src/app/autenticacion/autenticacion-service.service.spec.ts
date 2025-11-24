import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { AutenticacionService } from './autenticacion-service.service';
import { environment } from '../../environments/environment';

describe('AutenticacionService', () => {
  let service: AutenticacionService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/auth`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(AutenticacionService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login and store token', () => {
    const mockResponse = { token: 'test-token', user: { id: '1', email: 'test@test.com' } };
    const loginData = { email: 'test@test.com', password: 'password' };

    service.login(loginData).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${apiUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(loginData);
    req.flush(mockResponse);

    expect(localStorage.getItem('token')).toBe('test-token');
    expect(localStorage.getItem('user')).toBe(JSON.stringify(mockResponse.user));
  });

  it('should logout and clear localStorage', () => {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({ id: '1' }));

    service.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('should return true if user is logged in', () => {
    localStorage.setItem('token', 'test-token');
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('should return false if user is not logged in', () => {
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should get token from localStorage', () => {
    localStorage.setItem('token', 'test-token');
    expect(service.getToken()).toBe('test-token');
  });

  it('should return null if no token exists', () => {
    expect(service.getToken()).toBeNull();
  });

  it('should get user from localStorage', () => {
    const mockUser = { id: 1, email: 'test@test.com' };
    localStorage.setItem('user', JSON.stringify(mockUser));
    
    const user = service.getUser();
    
    expect(user).toEqual(mockUser);
  });

  it('should return null if no user exists', () => {
    expect(service.getUser()).toBeNull();
  });
});
