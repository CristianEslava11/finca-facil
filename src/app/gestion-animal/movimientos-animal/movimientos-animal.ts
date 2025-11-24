import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo } from '../models/chivo.model';
import { MovimientoAnimal, TipoMovimiento } from '../models/movimiento.model';

@Component({
  selector: 'app-movimientos-animal',
  standalone: false,
  templateUrl: './movimientos-animal.html',
  styleUrls: ['./movimientos-animal.css'],
})
export class MovimientosAnimal implements OnInit {

  chivo?: Chivo;
  movimientos: MovimientoAnimal[] = [];
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private gestionService: GestionAnimalService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/gestion-animal']);
      return;
    }
    this.cargarChivo(id);
  }

  cargarChivo(id: string) {
    this.loading = true;
    this.gestionService.getChivo(id).subscribe({
      next: (data) => {
        this.chivo = data;
        // Ordenar movimientos por fecha descendente (más reciente primero)
        this.movimientos = (data.movimientos || []).sort((a, b) => {
          const fechaA = new Date(a.fecha).getTime();
          const fechaB = new Date(b.fecha).getTime();
          return fechaB - fechaA;
        });
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.router.navigate(['/gestion-animal']);
      }
    });
  }

  volver() {
    if (this.chivo?.id) {
      this.router.navigate(['/gestion-animal/detalle', this.chivo.id]);
    } else {
      this.router.navigate(['/gestion-animal']);
    }
  }

  getTipoIcon(tipo: TipoMovimiento): string {
    const icons: Record<TipoMovimiento, string> = {
      'Compra': '🛒',
      'Nacimiento': '🐣',
      'Venta': '💰',
      'Muerte': '💀',
      'InicioLactancia': '🍼',
      'FinLactancia': '🚫',
      'Gestacion': '🤰',
      'CambioCorral': '🏠',
      'Peso': '⚖️',
      'Medicacion': '💊'
    };
    return icons[tipo] || '📌';
  }

  getTipoClass(tipo: TipoMovimiento): string {
    const classes: Record<TipoMovimiento, string> = {
      'Compra': 'marker-compra',
      'Nacimiento': 'marker-nacimiento',
      'Venta': 'marker-venta',
      'Muerte': 'marker-muerte',
      'InicioLactancia': 'marker-lactancia',
      'FinLactancia': 'marker-lactancia',
      'Gestacion': 'marker-gestacion',
      'CambioCorral': 'marker-corral',
      'Peso': 'marker-peso',
      'Medicacion': 'marker-medicacion'
    };
    return classes[tipo] || 'marker-default';
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return 'Sin fecha';
    
    // Parsear fecha ISO correctamente
    const date = new Date(fecha);
    
    // Verificar si la fecha es válida
    if (isNaN(date.getTime())) {
      return fecha; // Retornar string original si no se puede parsear
    }
    
    // Calcular diferencia en tiempo local
    const ahora = new Date();
    
    // Normalizar ambas fechas a medianoche para comparar solo días
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const ahoraOnly = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    
    const diff = ahoraOnly.getTime() - dateOnly.getTime();
    const dias = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (dias === 0) return 'Hoy';
    if (dias === 1) return 'Ayer';
    if (dias === -1) return 'Mañana';
    if (dias < -1) return date.toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' });
    if (dias < 7) return `Hace ${dias} días`;
    if (dias < 30) {
      const semanas = Math.floor(dias / 7);
      return semanas === 1 ? 'Hace 1 semana' : `Hace ${semanas} semanas`;
    }
    if (dias < 365) {
      const meses = Math.floor(dias / 30);
      return meses === 1 ? 'Hace 1 mes' : `Hace ${meses} meses`;
    }
    
    return date.toLocaleDateString('es-CO', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  getDetalles(mov: MovimientoAnimal): string {
    switch (mov.tipo) {
      case 'Venta':
        return mov.valorEconomico ? `Valor: $${mov.valorEconomico.toLocaleString()}` : '';
      case 'Compra':
        return mov.valorEconomico ? `Costo: $${mov.valorEconomico.toLocaleString()}` : '';
      case 'Peso':
        return mov.pesoKg ? `${mov.pesoKg} kg` : '';
      case 'CambioCorral':
        return mov.nuevaUbicacion ? `→ ${mov.nuevaUbicacion}` : '';
      case 'Nacimiento':
        return mov.pesoNacimientoKg ? `Peso al nacer: ${mov.pesoNacimientoKg} kg` : '';
      default:
        return '';
    }
  }
}
