import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { ClienteService } from '../../cliente/cliente.service.service';
import { AlertService } from '../../shared/alert.service';

interface Cliente {
  id: string;
  nombre: string;
  email?: string;
  telefono?: string;
  direccion?: string;
}

@Component({
  selector: 'app-comprar-animales',
  templateUrl: './comprar-animales.html',
  styleUrls: ['./comprar-animales.css'],
  standalone: false
})
export class ComprarAnimalesComponent implements OnInit {
  formularioCompra!: FormGroup;
  clientes: Cliente[] = [];
  cargandoClientes = false;
  enviando = false;

  constructor(
    private fb: FormBuilder,
    private gestionService: GestionAnimalService,
    private clienteService: ClienteService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarClientes();
  }

  inicializarFormulario(): void {
    this.formularioCompra = this.fb.group({
      proveedorId: [''],  // Opcional
      fechaCompra: [new Date().toISOString().split('T')[0]],
      chivos: this.fb.array([this.crearFormularioChivo()])
    });
  }

  crearFormularioChivo(): FormGroup {
    return this.fb.group({
      nombre: ['', Validators.required],
      sexo: ['M', Validators.required],
      edadMeses: [0, [Validators.required, Validators.min(0)]],
      precioCompra: [0, [Validators.required, Validators.min(0)]],
      ultimoPesoKg: [0, Validators.min(0)],
      ubicacion: ['Corral Principal'],
      estadoProductivo: ['Normal'],
      observaciones: ['']
    });
  }

  get chivosArray(): FormArray {
    return this.formularioCompra.get('chivos') as FormArray;
  }

  agregarChivo(): void {
    this.chivosArray.push(this.crearFormularioChivo());
  }

  eliminarChivo(index: number): void {
    if (this.chivosArray.length > 1) {
      this.chivosArray.removeAt(index);
    }
  }

  cargarClientes(): void {
    this.cargandoClientes = true;
    this.clienteService.getClientes().subscribe({
      next: (response) => {
        this.clientes = response.clientes || [];
        this.cargandoClientes = false;
      },
      error: (error) => {
        console.error('Error cargando clientes:', error);
        this.cargandoClientes = false;
      }
    });
  }

  calcularTotalGasto(): number {
    let total = 0;
    this.chivosArray.controls.forEach(control => {
      const precio = control.get('precioCompra')?.value || 0;
      total += precio;
    });
    return total;
  }

  registrarCompra(): void {
    if (this.formularioCompra.invalid) {
      this.alertService.warning('Formulario incompleto', 'Por favor completa todos los campos requeridos correctamente');
      return;
    }

    this.enviando = true;

    const formValue = this.formularioCompra.value;
    const proveedorId = formValue.proveedorId || null;
    
    // Buscar nombre del proveedor si se seleccionó
    let proveedorNombre = null;
    if (proveedorId) {
      const proveedor = this.clientes.find(c => c.id === proveedorId);
      proveedorNombre = proveedor ? proveedor.nombre : null;
    }

    const payload = {
      proveedorId: proveedorId,
      proveedorNombre: proveedorNombre,
      fechaCompra: formValue.fechaCompra + 'T00:00:00.000Z',
      chivos: formValue.chivos
    };

    this.gestionService.comprarAnimales(payload).subscribe({
      next: (response) => {
        this.enviando = false;
        this.alertService.success(
          '¡Compra registrada!',
          `${response.animales.length} chivo(s) agregado(s). Total gastado: $${response.totalGastado.toLocaleString()} COP`
        ).then(() => {
          this.router.navigate(['/gestion-animal/lista']);
        });
      },
      error: (error) => {
        this.enviando = false;
        const errorMsg = error.error?.error || 'Error al registrar la compra';
        this.alertService.error('Error en la compra', errorMsg);
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/gestion-animal/lista']);
  }
}
