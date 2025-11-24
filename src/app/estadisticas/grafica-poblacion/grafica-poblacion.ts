import { Component, OnInit } from '@angular/core';
import { EstadisticasService, PoblacionData } from '../estadisticas.service.service';

@Component({
  selector: 'app-grafica-poblacion',
  standalone: false,
  templateUrl: './grafica-poblacion.html',
  styleUrl: './grafica-poblacion.css',
})
export class GraficaPoblacion implements OnInit {

  poblacion: PoblacionData | null = null;
  loading = false;
  errorMsg = '';

  // Arrays para iterar en la vista
  estadosProductivos: Array<{key: string, value: number}> = [];

  constructor(private estadisticasService: EstadisticasService) {}

  ngOnInit(): void {
    this.cargarPoblacion();
  }

  cargarPoblacion() {
    this.loading = true;
    this.errorMsg = '';

    this.estadisticasService.getPoblacion().subscribe({
      next: (data) => {
        this.poblacion = data;
        this.procesarDatos();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error al cargar datos de población';
        this.loading = false;
      }
    });
  }

  procesarDatos() {
    if (this.poblacion && this.poblacion.porEstadoProductivo) {
      this.estadosProductivos = Object.entries(this.poblacion.porEstadoProductivo)
        .map(([key, value]) => ({ key, value }));
    }
  }

  getTotal(): number {
    return this.estadosProductivos.reduce((sum, item) => sum + item.value, 0);
  }

  getPorcentaje(cantidad: number): number {
    const total = this.getTotal();
    return total > 0 ? (cantidad / total) * 100 : 0;
  }

  getColorClass(index: number): string {
    const colors = ['primary', 'success', 'warning', 'danger', 'info', 'secondary'];
    return colors[index % colors.length];
  }
}
