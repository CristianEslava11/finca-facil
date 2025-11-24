import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo } from '../models/chivo.model';

interface StatsResumen {
  total: number;
  machos: number;
  hembras: number;
  lactancia: number;
  gestacion: number;
  vendidos: number;
  activos: number;
}

@Component({
  selector: 'app-dashboard-gestion',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard implements OnInit {

  loading = false;
  errorMsg = '';

  chivos: Chivo[] = [];
  stats: StatsResumen = {
    total: 0,
    machos: 0,
    hembras: 0,
    lactancia: 0,
    gestacion: 0,
    vendidos: 0,
    activos: 0,
  };

  constructor(
    private gestionService: GestionAnimalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarChivos();
  }

  private cargarChivos() {
    this.loading = true;
    this.gestionService.getTodosLosChivos().subscribe({
      next: (data) => {
        this.chivos = data || [];
        this.calcularStats();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando información de los chivos.';
        this.loading = false;
      }
    });
  }

  private calcularStats() {
    const chivos = this.chivos;

    this.stats.total = chivos.length;
    this.stats.machos = chivos.filter(c => c.sexo === 'M').length;
    this.stats.hembras = chivos.filter(c => c.sexo === 'H').length;
    this.stats.lactancia = chivos.filter(c => c.estadoProductivo === 'Lactancia').length;
    this.stats.gestacion = chivos.filter(c => c.estadoProductivo === 'Gestacion').length;
    this.stats.vendidos = chivos.filter(c => c.vendido).length;
    this.stats.activos = chivos.filter(c => c.activo).length;
  }

  irListaChivos() {
    this.router.navigate(['/gestion-animal/lista']);
  }
}
