import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GestionAnimalService } from '../gestion-animal.service.service';
import { Chivo, SexoChivo, EstadoProductivo } from '../models/chivo.model';

@Component({
  selector: 'app-lista-animales',
  standalone: false,
  templateUrl: './lista-animales.html',
  styleUrls: ['./lista-animales.css'],
})
export class ListaAnimales implements OnInit {

  chivos: Chivo[] = [];
  chivosFiltrados: Chivo[] = [];
  loading = false;
  errorMsg = '';

  // Filtros
  busqueda = '';
  filtroSexo: SexoChivo | 'Todos' = 'Todos';
  filtroEstado: EstadoProductivo | 'Todos' = 'Todos';
  filtroCorral = '';
  filtroActivo: 'Todos' | 'Activo' | 'Inactivo' = 'Todos';
  
  // Ordenamiento
  ordenarPor: 'nombre' | 'edad' | 'peso' | 'precio' | 'fecha' = 'nombre';
  ordenDireccion: 'asc' | 'desc' = 'asc';

  // Opciones para filtros
  sexos: (SexoChivo | 'Todos')[] = ['Todos', 'M', 'H'];
  estados: (EstadoProductivo | 'Todos')[] = ['Todos', 'Normal', 'Lactancia', 'Gestacion', 'Inactivo', 'Muerto'];
  corrales: string[] = [];

  constructor(
    private gestionService: GestionAnimalService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarChivos();
  }

  cargarChivos() {
    this.loading = true;
    this.gestionService.getChivos(1, 100).subscribe({
      next: (response) => {
        this.chivos = response.animales || [];
        this.extraerCorrales();
        this.aplicarFiltros();
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando la lista de chivos.';
        this.loading = false;
      }
    });
  }

  extraerCorrales() {
    const corralesUnicos = new Set<string>();
    this.chivos.forEach(ch => {
      if (ch.ubicacion) {
        corralesUnicos.add(ch.ubicacion);
      }
    });
    this.corrales = Array.from(corralesUnicos).sort();
  }

  aplicarFiltros() {
    let resultado = [...this.chivos];

    // Filtro por búsqueda (nombre)
    if (this.busqueda.trim()) {
      const termino = this.busqueda.toLowerCase().trim();
      resultado = resultado.filter(ch => 
        ch.nombre.toLowerCase().includes(termino)
      );
    }

    // Filtro por sexo
    if (this.filtroSexo !== 'Todos') {
      resultado = resultado.filter(ch => ch.sexo === this.filtroSexo);
    }

    // Filtro por estado
    if (this.filtroEstado !== 'Todos') {
      resultado = resultado.filter(ch => ch.estadoProductivo === this.filtroEstado);
    }

    // Filtro por corral
    if (this.filtroCorral) {
      resultado = resultado.filter(ch => ch.ubicacion === this.filtroCorral);
    }

    // Filtro por activo/inactivo
    if (this.filtroActivo === 'Activo') {
      resultado = resultado.filter(ch => ch.activo === true);
    } else if (this.filtroActivo === 'Inactivo') {
      resultado = resultado.filter(ch => ch.activo === false);
    }

    // Aplicar ordenamiento
    resultado = this.ordenarChivos(resultado);

    this.chivosFiltrados = resultado;
  }

  ordenarChivos(chivos: Chivo[]): Chivo[] {
    return chivos.sort((a, b) => {
      let comparacion = 0;

      switch (this.ordenarPor) {
        case 'nombre':
          comparacion = a.nombre.localeCompare(b.nombre);
          break;
        case 'edad':
          comparacion = (a.edadMeses || 0) - (b.edadMeses || 0);
          break;
        case 'peso':
          comparacion = (a.ultimoPesoKg || 0) - (b.ultimoPesoKg || 0);
          break;
        case 'precio':
          comparacion = (a.precio || 0) - (b.precio || 0);
          break;
        case 'fecha':
          // Ordenar por fecha de creación si existe
          const fechaA = new Date(a.fechaNacimiento || 0).getTime();
          const fechaB = new Date(b.fechaNacimiento || 0).getTime();
          comparacion = fechaA - fechaB;
          break;
      }

      return this.ordenDireccion === 'asc' ? comparacion : -comparacion;
    });
  }

  cambiarOrden(campo: 'nombre' | 'edad' | 'peso' | 'precio' | 'fecha') {
    if (this.ordenarPor === campo) {
      // Si ya está ordenando por este campo, cambiar dirección
      this.ordenDireccion = this.ordenDireccion === 'asc' ? 'desc' : 'asc';
    } else {
      // Si es un campo nuevo, ordenar ascendente
      this.ordenarPor = campo;
      this.ordenDireccion = 'asc';
    }
    this.aplicarFiltros();
  }

  limpiarFiltros() {
    this.busqueda = '';
    this.filtroSexo = 'Todos';
    this.filtroEstado = 'Todos';
    this.filtroCorral = '';
    this.filtroActivo = 'Todos';
    this.ordenarPor = 'nombre';
    this.ordenDireccion = 'asc';
    this.aplicarFiltros();
  }

  irRegistrar() {
    this.router.navigate(['/gestion-animal/registrar']);
  }

  irComprar() {
    this.router.navigate(['/gestion-animal/comprar']);
  }

  irNacimiento() {
    this.router.navigate(['/gestion-animal/nacimiento']);
  }

  irMuerte() {
    this.router.navigate(['/gestion-animal/muerte']);
  }

  irDetalle(id: string) {
    this.router.navigate(['/gestion-animal/detalle', id]);
  }

  irMovimientos(id: string) {
    this.router.navigate(['/gestion-animal/movimientos', id]);
  }
}
