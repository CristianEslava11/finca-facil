import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClienteService, Cliente } from '../cliente.service.service';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-editar-cliente',
  standalone: false,
  templateUrl: './editar-cliente.html',
  styleUrl: './editar-cliente.css',
})
export class EditarCliente implements OnInit {

  clienteForm: FormGroup;
  clienteId = '';
  loading = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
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

  ngOnInit(): void {
    this.clienteId = this.route.snapshot.paramMap.get('id') || '';
    if (this.clienteId) {
      this.cargarCliente();
    }
  }

  cargarCliente() {
    this.loading = true;

    this.clienteService.getCliente(this.clienteId).subscribe({
      next: (data) => {
        this.clienteForm.patchValue({
          nombre: data.nombre,
          email: data.email || '',
          telefono: data.telefono || '',
          direccion: data.direccion || ''
        });
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.alertService.error('Error al cargar', 'No se pudo cargar la información del cliente');
      }
    });
  }

  guardarCambios() {
    if (this.clienteForm.invalid) {
      this.alertService.warning('Formulario incompleto', 'Por favor, completa los campos obligatorios.');
      return;
    }

    this.loading = true;

    const clienteActualizado: Cliente = {
      id: this.clienteId,
      ...this.clienteForm.value
    };

    this.clienteService.actualizarCliente(this.clienteId, clienteActualizado).subscribe({
      next: () => {
        this.loading = false;
        this.alertService.success('¡Cliente actualizado!', 'Los cambios fueron guardados correctamente').then(() => {
          this.router.navigate(['/cliente/detalle', this.clienteId]);
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        const errorMsg = err.error?.error || 'Error al actualizar el cliente';
        this.alertService.error('Error al actualizar', errorMsg);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/cliente/detalle', this.clienteId]);
  }
}
