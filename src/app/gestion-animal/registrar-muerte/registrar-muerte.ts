import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';
import { Chivo } from '../models/chivo.model';

@Component({
  selector: 'app-registrar-muerte',
  standalone: false,
  templateUrl: './registrar-muerte.html',
  styleUrls: ['./registrar-muerte.css'],
})
export class RegistrarMuerte implements OnInit {

  formMuerte: FormGroup;
  loading = false;
  chivosActivos: Chivo[] = [];
  cargandoChivos = false;
  chivoSeleccionado?: Chivo;

  constructor(
    private fb: FormBuilder,
    private gestionService: GestionAnimalService,
    private router: Router,
    private alertService: AlertService
  ) {
    this.formMuerte = this.fb.group({
      chivoId: ['', Validators.required],
      fechaMuerte: ['', Validators.required],
      causa: ['', Validators.required],
      observaciones: ['']
    });
  }

  ngOnInit(): void {
    this.cargarChivosActivos();
  }

  cargarChivosActivos() {
    this.cargandoChivos = true;
    
    // Obtener todos los chivos activos que no estén vendidos
    this.gestionService.getTodosLosChivos().subscribe({
      next: (chivos) => {
        this.chivosActivos = chivos.filter(c => 
          c.activo && 
          !c.vendido &&
          c.estadoProductivo !== 'Muerto'
        );
        this.cargandoChivos = false;
      },
      error: (err) => {
        console.error(err);
        this.alertService.error('Error', 'No se pudieron cargar los chivos disponibles');
        this.cargandoChivos = false;
      }
    });
  }

  onChivoSeleccionado() {
    const chivoId = this.formMuerte.get('chivoId')?.value;
    this.chivoSeleccionado = this.chivosActivos.find(c => c.id === chivoId);
  }

  registrarMuerte() {
    if (this.formMuerte.invalid) {
      this.formMuerte.markAllAsTouched();
      this.alertService.warning('Formulario incompleto', 'Por favor completa todos los campos requeridos');
      return;
    }

    const formValue = this.formMuerte.value;
    const chivoId = formValue.chivoId;

    this.alertService.confirm(
      '¿Confirmar muerte?',
      `¿Estás seguro de registrar la muerte de "${this.chivoSeleccionado?.nombre}"? Este cambio afectará las estadísticas.`,
      'Sí, registrar',
      'Cancelar'
    ).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;

        // Actualizar el chivo: marcar como muerto e inactivo
        const actualizacion: Partial<Chivo> = {
          estadoProductivo: 'Muerto' as const,
          activo: false
        };

        this.gestionService.actualizarChivo(chivoId, actualizacion).subscribe({
          next: () => {
            // Agregar movimiento de muerte
            const payload = {
              tipo: 'Muerte',
              fecha: formValue.fechaMuerte,
              descripcion: `Causa: ${formValue.causa}. ${formValue.observaciones || ''}`.trim()
            };

            this.gestionService.registrarMovimiento(chivoId, payload).subscribe({
              next: () => {
                this.loading = false;
                this.alertService.success(
                  'Muerte registrada',
                  `Se ha registrado la muerte de "${this.chivoSeleccionado?.nombre}"`
                ).then(() => {
                  this.router.navigate(['/gestion-animal/lista']);
                });
              },
              error: (err: any) => {
                console.error(err);
                this.loading = false;
                this.alertService.warning(
                  'Parcialmente registrado',
                  'El chivo fue marcado como muerto pero no se pudo agregar el movimiento'
                );
                this.router.navigate(['/gestion-animal/lista']);
              }
            });
          },
          error: (err) => {
            console.error(err);
            this.loading = false;
            const errorMsg = err.error?.error || 'Error al registrar la muerte';
            this.alertService.error('Error en el registro', errorMsg);
          }
        });
      }
    });
  }

  cancelar() {
    this.router.navigate(['/gestion-animal/lista']);
  }

  hasError(campo: string): boolean {
    const control = this.formMuerte.get(campo);
    return !!(control && control.invalid && control.touched);
  }
}
