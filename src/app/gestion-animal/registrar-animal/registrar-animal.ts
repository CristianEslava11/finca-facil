import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-registrar-animal',
  standalone: false,
  templateUrl: './registrar-animal.html',
  styleUrls: ['./registrar-animal.css'],
})
export class RegistrarAnimal {

  formChivo: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private gestionService: GestionAnimalService,
    private router: Router,
    private alertService: AlertService
  ) {
    this.formChivo = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      sexo: ['H', [Validators.required]],            // H por defecto
      edadMeses: [0, [Validators.required, Validators.min(0)]],
      ubicacion: ['', [Validators.required]],
      ultimoPesoKg: [0, [Validators.min(0)]],
      precio: [0, [Validators.min(0)]],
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

    this.gestionService.crearChivo(payload).subscribe({
      next: (chivoCreado) => {
        this.loading = false;
        this.alertService.success('¡Chivo registrado!', 'El chivo fue agregado correctamente').then(() => {
          this.router.navigate(['/gestion-animal/lista']);
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        const errorMsg = err.error?.error || 'Error registrando el chivo. Revisa los datos o inténtalo más tarde.';
        this.alertService.error('Error en el registro', errorMsg);
      }
    });
  }

  cancelar() {
    this.router.navigate(['/gestion-animal/lista']);
  }

  // helpers para mostrar errores en la plantilla
  campoInvalido(campo: string): boolean {
    const control = this.formChivo.get(campo);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
