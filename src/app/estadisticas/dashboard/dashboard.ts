import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { EstadisticasService, DashboardData } from '../estadisticas.service.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit, AfterViewInit {

  @ViewChild('chartInventario') chartInventarioRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('chartMovimientos') chartMovimientosRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('chartFinanciero') chartFinancieroRef?: ElementRef<HTMLCanvasElement>;

  loading = false;
  errorMsg = '';
  
  stats: DashboardData = {
    totalAnimales: 0,
    animalesActivos: 0,
    animalesVendidos: 0,
    animalesMuertos: 0,
    totalVentas: 0,
    totalVentasDinero: 0,
    totalComprasDinero: 0,
    gananciaNeta: 0,
    valorInventarioActual: 0,
    margenGananciaPromedio: 0,
    totalMuertes: 0,
    totalNacimientos: 0,
    totalClientes: 0
  };

  private chartInventario?: Chart;
  private chartMovimientos?: Chart;
  private chartFinanciero?: Chart;

  constructor(private estadisticasService: EstadisticasService) {}

  ngOnInit(): void {
    this.cargarEstadisticas();
  }

  ngAfterViewInit(): void {
    // Las gráficas se crearán después de cargar los datos
  }

  cargarEstadisticas() {
    this.loading = true;
    this.errorMsg = '';

    this.estadisticasService.getDashboard().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
        
        // Crear gráficas después de cargar datos
        setTimeout(() => {
          this.crearGraficas();
        }, 100);
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando estadísticas.';
        this.loading = false;
      }
    });
  }

  crearGraficas() {
    this.crearGraficaInventario();
    this.crearGraficaMovimientos();
    this.crearGraficaFinanciera();
  }

  crearGraficaInventario() {
    if (!this.chartInventarioRef) return;

    const ctx = this.chartInventarioRef.nativeElement.getContext('2d');
    if (!ctx) return;

    // Destruir gráfica anterior si existe
    if (this.chartInventario) {
      this.chartInventario.destroy();
    }

    const config: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: ['Activos', 'Vendidos', 'Muertos'],
        datasets: [{
          data: [
            this.stats.animalesActivos,
            this.stats.animalesVendidos,
            this.stats.animalesMuertos
          ],
          backgroundColor: [
            '#10b981', // Verde para activos
            '#f59e0b', // Naranja para vendidos
            '#ef4444'  // Rojo para muertos
          ],
          borderColor: '#020617',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#e5e7eb',
              padding: 15,
              font: { size: 12 }
            }
          },
          tooltip: {
            backgroundColor: '#1f2937',
            titleColor: '#e5e7eb',
            bodyColor: '#e5e7eb',
            borderColor: '#374151',
            borderWidth: 1
          }
        }
      }
    };

    this.chartInventario = new Chart(ctx, config);
  }

  crearGraficaMovimientos() {
    if (!this.chartMovimientosRef) return;

    const ctx = this.chartMovimientosRef.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.chartMovimientos) {
      this.chartMovimientos.destroy();
    }

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: ['Nacimientos', 'Muertes', 'Ventas'],
        datasets: [{
          label: 'Cantidad',
          data: [
            this.stats.totalNacimientos,
            this.stats.totalMuertes,
            this.stats.totalVentas
          ],
          backgroundColor: [
            '#10b981', // Verde
            '#ef4444', // Rojo
            '#f59e0b'  // Naranja
          ],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#9ca3af',
              font: { size: 11 }
            },
            grid: {
              color: '#1f2937'
            }
          },
          x: {
            ticks: {
              color: '#9ca3af',
              font: { size: 11 }
            },
            grid: {
              display: false
            }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#1f2937',
            titleColor: '#e5e7eb',
            bodyColor: '#e5e7eb',
            borderColor: '#374151',
            borderWidth: 1
          }
        }
      }
    };

    this.chartMovimientos = new Chart(ctx, config);
  }

  crearGraficaFinanciera() {
    if (!this.chartFinancieroRef) return;

    const ctx = this.chartFinancieroRef.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.chartFinanciero) {
      this.chartFinanciero.destroy();
    }

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: ['Ingresos', 'Gastos', 'Ganancia Neta'],
        datasets: [{
          label: 'COP',
          data: [
            this.stats.totalVentasDinero,
            this.stats.totalComprasDinero,
            this.stats.gananciaNeta
          ],
          backgroundColor: [
            '#10b981', // Verde
            '#ef4444', // Rojo
            this.stats.gananciaNeta >= 0 ? '#3b82f6' : '#dc2626'  // Azul o rojo
          ],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              color: '#9ca3af',
              font: { size: 11 },
              callback: function(value) {
                return '$' + value.toLocaleString();
              }
            },
            grid: {
              color: '#1f2937'
            }
          },
          x: {
            ticks: {
              color: '#9ca3af',
              font: { size: 11 }
            },
            grid: {
              display: false
            }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#1f2937',
            titleColor: '#e5e7eb',
            bodyColor: '#e5e7eb',
            borderColor: '#374151',
            borderWidth: 1,
            callbacks: {
              label: function(context) {
                const value = context.parsed.y ?? 0;
                return 'COP $' + value.toLocaleString();
              }
            }
          }
        }
      }
    };

    this.chartFinanciero = new Chart(ctx, config);
  }

  ngOnDestroy() {
    if (this.chartInventario) this.chartInventario.destroy();
    if (this.chartMovimientos) this.chartMovimientos.destroy();
    if (this.chartFinanciero) this.chartFinanciero.destroy();
  }
}
