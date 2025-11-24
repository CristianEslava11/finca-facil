import { TestBed } from '@angular/core/testing';
import { AlertService } from './alert.service';
import Swal from 'sweetalert2';

describe('AlertService', () => {
  let service: AlertService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call Swal.fire for success', () => {
    spyOn(Swal, 'fire');

    service.success('Test Title', 'Test Message');

    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should call Swal.fire for error', () => {
    spyOn(Swal, 'fire');

    service.error('Error Title', 'Error Message');

    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should call Swal.fire for warning', () => {
    spyOn(Swal, 'fire');

    service.warning('Warning Title', 'Warning Message');

    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should call Swal.fire for info', () => {
    spyOn(Swal, 'fire');

    service.info('Info Title', 'Info Message');

    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should call Swal.fire for confirmDelete', () => {
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({ isConfirmed: true } as any));

    service.confirmDelete('Title', 'Text', 'Yes', 'No');

    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should call Swal.fire for confirm', () => {
    spyOn(Swal, 'fire').and.returnValue(Promise.resolve({ isConfirmed: true } as any));

    service.confirm('Title', 'Text', 'Yes', 'No');

    expect(Swal.fire).toHaveBeenCalled();
  });

  it('should call Swal.fire for toast', () => {
    spyOn(Swal, 'fire');

    service.toast('Success message', 'success');

    expect(Swal.fire).toHaveBeenCalled();
  });
});
