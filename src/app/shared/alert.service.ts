import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  
  private readonly darkTheme = {
    background: '#020617',
    color: '#e5e7eb',
    confirmButtonColor: '#3b82f6',
    cancelButtonColor: '#6b7280',
    iconColor: '#3b82f6'
  };

  /**
   * Muestra un mensaje de éxito
   */
  success(title: string, text?: string): Promise<any> {
    return Swal.fire({
      icon: 'success',
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      confirmButtonColor: '#10b981',
      iconColor: '#10b981',
      timer: 3000,
      timerProgressBar: true,
      showConfirmButton: true,
      confirmButtonText: 'Aceptar'
    });
  }

  /**
   * Muestra un mensaje de error
   */
  error(title: string, text?: string): Promise<any> {
    return Swal.fire({
      icon: 'error',
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      confirmButtonColor: '#dc2626',
      iconColor: '#dc2626',
      confirmButtonText: 'Cerrar'
    });
  }

  /**
   * Muestra un mensaje de advertencia
   */
  warning(title: string, text?: string): Promise<any> {
    return Swal.fire({
      icon: 'warning',
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      confirmButtonColor: '#d97706',
      iconColor: '#f59e0b',
      confirmButtonText: 'Entendido'
    });
  }

  /**
   * Muestra un mensaje de información
   */
  info(title: string, text?: string): Promise<any> {
    return Swal.fire({
      icon: 'info',
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      confirmButtonColor: this.darkTheme.confirmButtonColor,
      iconColor: '#06b6d4',
      confirmButtonText: 'Aceptar'
    });
  }

  /**
   * Muestra un diálogo de confirmación
   */
  confirm(
    title: string, 
    text: string, 
    confirmText: string = 'Sí, confirmar', 
    cancelText: string = 'Cancelar'
  ): Promise<any> {
    return Swal.fire({
      icon: 'question',
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: this.darkTheme.cancelButtonColor,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      iconColor: '#06b6d4',
      reverseButtons: true
    });
  }

  /**
   * Confirmación de eliminación (rojo)
   */
  confirmDelete(
    title: string, 
    text: string, 
    confirmText: string = 'Sí, eliminar', 
    cancelText: string = 'Cancelar'
  ): Promise<any> {
    return Swal.fire({
      icon: 'warning',
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: this.darkTheme.cancelButtonColor,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
      iconColor: '#f59e0b',
      reverseButtons: true
    });
  }

  /**
   * Toast (notificación pequeña en esquina)
   */
  toast(message: string, icon: 'success' | 'error' | 'warning' | 'info' = 'success'): void {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      }
    });

    Toast.fire({
      icon: icon,
      title: message
    });
  }

  /**
   * Cargando (loading)
   */
  loading(title: string = 'Procesando...', text?: string): void {
    Swal.fire({
      title: title,
      text: text,
      background: this.darkTheme.background,
      color: this.darkTheme.color,
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  }

  /**
   * Cierra cualquier alerta abierta
   */
  close(): void {
    Swal.close();
  }
}
