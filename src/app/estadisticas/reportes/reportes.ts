import { Component, OnInit } from '@angular/core';
import { EstadisticasService, ReportesData } from '../estadisticas.service.service';

@Component({
  selector: 'app-reportes',
  standalone: false,
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes implements OnInit {

  loading = false;
  errorMsg = '';
  
  data: ReportesData = {
    movimientosPorTipo: {},
    animalesPorUbicacion: {}
  };

  constructor(private estadisticasService: EstadisticasService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos() {
    this.loading = true;
    this.errorMsg = '';

    this.estadisticasService.getReportes().subscribe({
      next: (data) => {
        this.data = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando reportes.';
        this.loading = false;
      }
    });
  }

  get movimientosArray() {
    return Object.entries(this.data.movimientosPorTipo);
  }

  get ubicacionesArray() {
    return Object.entries(this.data.animalesPorUbicacion);
  }

  get totalMovimientos(): number {
    return Object.values(this.data.movimientosPorTipo).reduce((a, b) => a + b, 0);
  }

  get totalAnimales(): number {
    return Object.values(this.data.animalesPorUbicacion).reduce((a, b) => a + b, 0);
  }
}
