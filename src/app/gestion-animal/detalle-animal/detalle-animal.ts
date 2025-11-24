import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo } from '../models/chivo.model';
import { AlertService } from '../../shared/alert.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-detalle-animal',
  standalone: false,
  templateUrl: './detalle-animal.html',
  styleUrls: ['./detalle-animal.css'],
})
export class DetalleAnimal implements OnInit, AfterViewInit {

  @ViewChild('chartPeso') chartPesoRef?: ElementRef<HTMLCanvasElement>;

  chivo?: Chivo;
  loading = false;
  errorMsg = '';
  private chartPeso?: Chart;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gestionService: GestionAnimalService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMsg = 'ID de chivo no proporcionado.';
      return;
    }
    this.cargarChivo(id);
  }

  ngAfterViewInit(): void {
    // La gráfica se creará después de cargar los datos
  }

  cargarChivo(id: string) {
    this.loading = true;
    this.gestionService.getChivo(id).subscribe({
      next: (data) => {
        this.chivo = data;
        this.loading = false;
        
        // Crear gráfica de peso después de cargar datos
        setTimeout(() => {
          this.crearGraficaPeso();
        }, 100);
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando la información del chivo.';
        this.loading = false;
      }
    });
  }

  crearGraficaPeso() {
    if (!this.chartPesoRef || !this.chivo) return;

    const ctx = this.chartPesoRef.nativeElement.getContext('2d');
    if (!ctx) return;

    // Destruir gráfica anterior si existe
    if (this.chartPeso) {
      this.chartPeso.destroy();
    }

    // Extraer movimientos de peso
    const movimientosPeso = (this.chivo.movimientos || [])
      .filter(m => m.tipo === 'Peso' && m.pesoKg)
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());

    // Si hay peso al nacer, agregarlo como primer punto
    const labels: string[] = [];
    const datos: number[] = [];

    if (this.chivo.fechaNacimiento && movimientosPeso.length > 0) {
      const pesoNacimiento = movimientosPeso[0].pesoNacimientoKg || movimientosPeso[0].pesoKg;
      if (pesoNacimiento) {
        labels.push(this.formatearFecha(this.chivo.fechaNacimiento));
        datos.push(pesoNacimiento);
      }
    }

    // Agregar todos los registros de peso
    movimientosPeso.forEach(mov => {
      labels.push(this.formatearFecha(mov.fecha));
      datos.push(mov.pesoKg!);
    });

    // Si no hay datos suficientes, no crear gráfica
    if (datos.length < 2) {
      return;
    }

    const config: ChartConfiguration = {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Peso (kg)',
          data: datos,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#020617',
          pointBorderWidth: 2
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
                return value + ' kg';
              }
            },
            grid: {
              color: '#1f2937'
            }
          },
          x: {
            ticks: {
              color: '#9ca3af',
              font: { size: 10 },
              maxRotation: 45,
              minRotation: 45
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
                return 'Peso: ' + context.parsed.y + ' kg';
              }
            }
          }
        }
      }
    };

    this.chartPeso = new Chart(ctx, config);
  }

  formatearFecha(fecha: string): string {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-CO', { 
      month: 'short', 
      day: 'numeric',
      year: '2-digit'
    });
  }

  tieneDatosPeso(): boolean {
    if (!this.chivo?.movimientos) return false;
    const movimientosPeso = this.chivo.movimientos.filter(m => m.tipo === 'Peso' && m.pesoKg);
    return movimientosPeso.length >= 2;
  }

  volverLista() {
    this.router.navigate(['/gestion-animal/lista']);
  }

  editarChivo() {
    if (this.chivo?.id) {
      this.router.navigate(['/gestion-animal/editar', this.chivo.id]);
    }
  }

  venderChivo() {
    if (this.chivo?.id) {
      this.router.navigate(['/gestion-animal/vender', this.chivo.id]);
    }
  }

  verMovimientos() {
    if (this.chivo?.id) {
      this.router.navigate(['/gestion-animal/movimientos', this.chivo.id]);
    }
  }

  eliminarChivo() {
    if (!this.chivo) return;

    // Validar que el chivo no esté vendido
    if (this.chivo.vendido) {
      this.alertService.warning(
        'No se puede eliminar',
        'Los chivos vendidos no pueden ser eliminados para preservar el historial de ventas y estadísticas.'
      );
      return;
    }

    this.alertService.confirmDelete(
      '¿Eliminar chivo?',
      `Estás a punto de eliminar a "${this.chivo.nombre}". Esta acción no se puede deshacer y el chivo será eliminado permanentemente de la base de datos.`,
      'Sí, eliminar',
      'Cancelar'
    ).then((result) => {
      if (result.isConfirmed) {
        const nombreChivo = this.chivo?.nombre;
        this.gestionService.eliminarChivo(this.chivo!.id).subscribe({
          next: () => {
            this.alertService.success(
              '¡Eliminado!',
              `El chivo "${nombreChivo}" ha sido eliminado exitosamente.`
            ).then(() => {
              this.router.navigate(['/gestion-animal/lista']);
            });
          },
          error: (err) => {
            console.error(err);
            const errorMsg = err.error?.mensaje || err.error?.error || 'No se pudo eliminar el chivo. Por favor intenta de nuevo.';
            this.alertService.error('Error al eliminar', errorMsg);
          }
        });
      }
    });
  }

  ngOnDestroy() {
    if (this.chartPeso) {
      this.chartPeso.destroy();
    }
  }
}
