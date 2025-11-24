import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';
import { Chivo } from '../models/chivo.model';

@Component({
  selector: 'app-registrar-nacimiento',
  standalone: false,
  templateUrl: './registrar-nacimiento.html',
  styleUrls: ['./registrar-nacimiento.css'],
})
export class RegistrarNacimiento implements OnInit {

  formNacimiento: FormGroup;
  loading = false;
  madres: Chivo[] = []; // Solo hembras activas
  cargandoMadres = false;

  constructor(
    private fb: FormBuilder,
    private gestionService: GestionAnimalService,
    private router: Router,
    private alertService: AlertService
  ) {
    this.formNacimiento = this.fb.group({
      madreId: ['', Validators.required],
      nombreCria: ['', [Validators.required, Validators.minLength(2)]],
      sexoCria: ['H', Validators.required],
      fechaNacimiento: ['', Validators.required],
      pesoNacimiento: [0, [Validators.min(0)]],
      observaciones: ['']
    });
  }

  ngOnInit(): void {
    this.cargarMadres();
  }

  cargarMadres() {
    this.cargandoMadres = true;
    
    // Obtener todas las chivas (hembras) activas que podrían ser madres
    this.gestionService.getTodosLosChivos().subscribe({
      next: (chivos) => {
        this.madres = chivos.filter(c => 
          c.sexo === 'H' && 
          c.activo && 
          !c.vendido
        );
        this.cargandoMadres = false;
      },
      error: (err) => {
        console.error(err);
        this.alertService.error('Error', 'No se pudieron cargar las madres disponibles');
        this.cargandoMadres = false;
      }
    });
  }

  registrarNacimiento() {
    if (this.formNacimiento.invalid) {
      this.formNacimiento.markAllAsTouched();
      this.alertService.warning('Formulario incompleto', 'Por favor completa todos los campos requeridos');
      return;
    }

    this.loading = true;

    const formValue = this.formNacimiento.value;
    
    // Datos de la cría
    const criaNueva: Partial<Chivo> = {
      nombre: formValue.nombreCria,
      sexo: formValue.sexoCria,
      edadMeses: 0, // Recién nacido
      ubicacion: 'Corral de crías',
      ultimoPesoKg: formValue.pesoNacimiento || 0,
      precio: 0,
      madreId: formValue.madreId,
      fechaNacimiento: formValue.fechaNacimiento,
      estadoProductivo: 'Normal' as const,
      activo: true,
      vendido: false
    };

    // Primero crear el chivo
    this.gestionService.crearChivo(criaNueva).subscribe({
      next: (chivoCreado) => {
        // Ahora agregar movimiento de nacimiento al chivo recién creado
        const movimiento = {
          tipo: 'Nacimiento',
          fecha: formValue.fechaNacimiento,
          descripcion: formValue.observaciones || `Nacimiento de ${formValue.nombreCria}. Madre: ID ${formValue.madreId}`,
          pesoKg: formValue.pesoNacimiento || null,
          nuevaUbicacion: 'Corral de crías'
        };

        this.gestionService.registrarMovimiento(chivoCreado.id, movimiento).subscribe({
          next: () => {
            this.loading = false;
            this.alertService.success(
              '¡Nacimiento registrado!',
              `${formValue.nombreCria} ha sido registrado exitosamente`
            ).then(() => {
              this.router.navigate(['/gestion-animal/lista']);
            });
          },
          error: (err: any) => {
            console.error(err);
            this.loading = false;
            this.alertService.warning(
              'Chivo creado',
              'El chivo fue creado pero no se pudo registrar el movimiento de nacimiento'
            );
            this.router.navigate(['/gestion-animal/lista']);
          }
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        const errorMsg = err.error?.error || 'Error al registrar el nacimiento';
        this.alertService.error('Error en el registro', errorMsg);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/gestion-animal/lista']);
  }

  // Helper para mostrar errores
  hasError(campo: string): boolean {
    const control = this.formNacimiento.get(campo);
    return !!(control && control.invalid && control.touched);
  }
}
