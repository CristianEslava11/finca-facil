import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { ClienteService, Cliente } from '../../cliente/cliente.service.service';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-vender-animal',
  standalone: false,
  templateUrl: './vender-animal.html',
  styleUrls: ['./vender-animal.css'],
})
export class VenderAnimal implements OnInit {

  formVenta: FormGroup;
  chivoId = '';
  chivoNombre = '';
  chivoPrecioBase = 0;
  loading = false;
  loadingClientes = false;
  errorMsg = '';
  successMsg = '';
  clientes: Cliente[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private gestionService: GestionAnimalService,
    private clienteService: ClienteService,
    private alertService: AlertService
  ) {
    this.formVenta = this.fb.group({
      precioVenta: [0, [Validators.required, Validators.min(0)]],
      clienteId: [''],
      fechaVenta: [new Date().toISOString().split('T')[0], [Validators.required]],
      observaciones: [''],
    });
  }

  ngOnInit(): void {
    this.chivoId = this.route.snapshot.paramMap.get('id') || '';
    if (this.chivoId) {
      this.cargarChivo();
      this.cargarClientes();
    }
  }

  cargarChivo() {
    this.loading = true;
    this.errorMsg = '';

    this.gestionService.getChivo(this.chivoId).subscribe({
      next: (chivo: any) => {
        this.chivoNombre = chivo.nombre;
        this.chivoPrecioBase = chivo.precio || 0;
        
        // Pre-cargar el precio base si existe
        if (chivo.precio) {
          this.formVenta.patchValue({ precioVenta: chivo.precio });
        }

        // Verificar si ya está vendido
        if (chivo.vendido) {
          this.errorMsg = 'Este chivo ya fue vendido.';
        }

        this.loading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.errorMsg = 'Error cargando información del chivo.';
        this.loading = false;
      }
    });
  }

  cargarClientes() {
    this.loadingClientes = true;
    
    this.clienteService.getClientes(1, 1000).subscribe({
      next: (response) => {
        this.clientes = response.clientes;
        this.loadingClientes = false;
      },
      error: (err: any) => {
        console.error(err);
        this.loadingClientes = false;
      }
    });
  }

  vender() {
    if (this.formVenta.invalid) {
      this.formVenta.markAllAsTouched();
      this.errorMsg = 'Por favor completa los campos obligatorios.';
      return;
    }

    if (this.errorMsg.includes('ya fue vendido')) {
      return;
    }

    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';

    const payload = {
      precioVenta: this.formVenta.value.precioVenta,
      fechaVenta: this.formVenta.value.fechaVenta,
      observaciones: this.formVenta.value.observaciones,
      clienteId: this.formVenta.value.clienteId || null,
      clienteNombre: this.getClienteNombre(this.formVenta.value.clienteId)
    };

    this.gestionService.venderChivo(this.chivoId, payload).subscribe({
      next: () => {
        this.loading = false;
        this.alertService.success(
          '¡Venta registrada!',
          'La venta se ha registrado correctamente en el sistema.'
        ).then(() => {
          this.router.navigate(['/gestion-animal/detalle', this.chivoId]);
        });
      },
      error: (err: any) => {
        console.error(err);
        this.loading = false;
        const errorMsg = err.error?.error || 'Error al registrar la venta.';
        this.alertService.error('Error en la venta', errorMsg);
      }
    });
  }

  getClienteNombre(clienteId: string): string {
    if (!clienteId) return '';
    const cliente = this.clientes.find(c => c.id === clienteId);
    return cliente ? cliente.nombre : '';
  }

  cancelar() {
    this.router.navigate(['/gestion-animal/detalle', this.chivoId]);
  }

  campoInvalido(campo: string): boolean {
    const control = this.formVenta.get(campo);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
