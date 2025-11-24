import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-editar-animal',
  standalone: false,
  templateUrl: './editar-animal.html',
  styleUrls: ['./editar-animal.css'],
})
export class EditarAnimal implements OnInit {

  formChivo: FormGroup;
  chivoId = '';
  loading = false;
  pesoOriginal = 0; // Para comparar si cambió el peso

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private gestionService: GestionAnimalService,
    private alertService: AlertService
  ) {
    this.formChivo = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      sexo: ['H', [Validators.required]],
      edadMeses: [0, [Validators.required, Validators.min(0)]],
      ubicacion: [''],
      ultimoPesoKg: [0, [Validators.min(0)]],
      precio: [0, [Validators.min(0)]],
      estadoProductivo: ['Normal'],
    });
  }

  ngOnInit(): void {
    this.chivoId = this.route.snapshot.paramMap.get('id') || '';
    if (this.chivoId) {
      this.cargarChivo();
    }
  }

  cargarChivo() {
    this.loading = true;

    this.gestionService.getChivo(this.chivoId).subscribe({
      next: (chivo: any) => {
        this.pesoOriginal = chivo.ultimoPesoKg || 0; // Guardar peso original
        
        this.formChivo.patchValue({
          nombre: chivo.nombre,
          sexo: chivo.sexo,
          edadMeses: chivo.edadMeses,
          ubicacion: chivo.ubicacion || '',
          ultimoPesoKg: chivo.ultimoPesoKg || 0,
          precio: chivo.precio || 0,
          estadoProductivo: chivo.estadoProductivo || 'Normal',
        });
        this.loading = false;
      },
      error: (err: any) => {
        console.error(err);
        this.loading = false;
        this.alertService.error('Error al cargar', 'No se pudo cargar la información del chivo');
      }
    });
  }

  guardar() {
    if (this.formChivo.invalid) {
      this.formChivo.markAllAsTouched();
      this.alertService.warning('Formulario incompleto', 'Por favor completa todos los campos requeridos');
      return;
    }

    this.loading = true;

    const payload = this.formChivo.value;
    const pesoNuevo = payload.ultimoPesoKg || 0;

    this.gestionService.actualizarChivo(this.chivoId, payload).subscribe({
      next: () => {
        // Si el peso cambió, registrar movimiento de peso
        if (pesoNuevo !== this.pesoOriginal && pesoNuevo > 0) {
          this.registrarMovimientoPeso(pesoNuevo);
        } else {
          this.finalizarGuardado();
        }
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        const errorMsg = err.error?.error || 'Error actualizando el chivo';
        this.alertService.error('Error al actualizar', errorMsg);
      }
    });
  }

  registrarMovimientoPeso(pesoKg: number) {
    const movimientoData = {
      tipo: 'Peso',
      fecha: new Date().toISOString(),
      descripcion: `Peso actualizado: ${pesoKg} kg`,
      pesoKg: pesoKg
    };

    this.gestionService.registrarMovimiento(this.chivoId, movimientoData).subscribe({
      next: () => {
        this.finalizarGuardado();
      },
      error: (err) => {
        console.error('Error registrando movimiento de peso:', err);
        // Aún así finalizar, el chivo ya se actualizó
        this.finalizarGuardado();
      }
    });
  }

  finalizarGuardado() {
    this.loading = false;
    this.alertService.success('¡Chivo actualizado!', 'Los cambios fueron guardados correctamente').then(() => {
      this.router.navigate(['/gestion-animal/detalle', this.chivoId]);
    });
  }

  cancelar() {
    this.router.navigate(['/gestion-animal/detalle', this.chivoId]);
  }

  campoInvalido(campo: string): boolean {
    const control = this.formChivo.get(campo);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
