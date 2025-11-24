import { Component, OnInit } from '@angular/core';
import { EstadisticasService, SexoEdadData } from '../estadisticas.service.service';

@Component({
  selector: 'app-distribucion-sexo-edad',
  standalone: false,
  templateUrl: './distribucion-sexo-edad.html',
  styleUrl: './distribucion-sexo-edad.css',
})
export class DistribucionSexoEdad implements OnInit {

  loading = false;
  errorMsg = '';
  
  data: SexoEdadData = {
    porSexo: {
      machos: 0,
      hembras: 0
    },
    porEdad: {
      crias: 0,
      jovenes: 0,
      adultos: 0,
      viejos: 0
    }
  };

  constructor(private estadisticasService: EstadisticasService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos() {
    this.loading = true;
    this.errorMsg = '';

    this.estadisticasService.getSexoEdad().subscribe({
      next: (data) => {
        this.data = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando distribución por sexo y edad.';
        this.loading = false;
      }
    });
  }

  get totalSexo(): number {
    return this.data.porSexo.machos + this.data.porSexo.hembras;
  }

  get totalEdad(): number {
    return this.data.porEdad.crias + this.data.porEdad.jovenes + 
           this.data.porEdad.adultos + this.data.porEdad.viejos;
  }

  porcentajeSexo(valor: number): number {
    return this.totalSexo > 0 ? (valor / this.totalSexo * 100) : 0;
  }

  porcentajeEdad(valor: number): number {
    return this.totalEdad > 0 ? (valor / this.totalEdad * 100) : 0;
  }
}
