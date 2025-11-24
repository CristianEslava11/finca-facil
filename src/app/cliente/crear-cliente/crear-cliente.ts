import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ClienteService, Cliente } from '../cliente.service.service';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-crear-cliente',
  standalone: false,
  templateUrl: './crear-cliente.html',
  styleUrl: './crear-cliente.css',
})
export class CrearCliente {

  clienteForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private clienteService: ClienteService,
    private alertService: AlertService
  ) {
    this.clienteForm = this.fb.group({
      nombre: ['', Validators.required],
      email: ['', [Validators.email]],
      telefono: [''],
      direccion: ['']
    });
  }

  crearCliente() {
    if (this.clienteForm.invalid) {
      this.alertService.warning('Formulario incompleto', 'Por favor, completa los campos obligatorios.');
      return;
    }

    this.loading = true;

    const nuevoCliente: Partial<Cliente> = this.clienteForm.value;

    this.clienteService.crearCliente(nuevoCliente).subscribe({
      next: (response) => {
        this.loading = false;
        this.alertService.success('¡Cliente creado!', 'El cliente fue registrado correctamente').then(() => {
          this.router.navigate(['/cliente']);
        });
      },
      error: (err) => {
        console.error('Error completo:', err);
        this.loading = false;
        
        let errorMsg = 'Error al crear el cliente';
        if (err.status === 0) {
          errorMsg = 'No se puede conectar con el servidor. ¿Está el backend ejecutándose?';
        } else if (err.status === 401) {
          errorMsg = 'No autorizado. Por favor, inicia sesión nuevamente.';
        } else if (err.error?.error) {
          errorMsg = err.error.error;
        } else {
          errorMsg = `Error al crear el cliente (${err.status})`;
        }
        
        this.alertService.error('Error en el registro', errorMsg);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/cliente']);
  }
}
