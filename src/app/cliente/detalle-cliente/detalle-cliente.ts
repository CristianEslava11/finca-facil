import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClienteService, Cliente } from '../cliente.service.service';
import { GestionAnimalService } from '../../gestion-animal/gestion-animal.service.service';
import { Chivo } from '../../gestion-animal/models/chivo.model';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-detalle-cliente',
  standalone: false,
  templateUrl: './detalle-cliente.html',
  styleUrl: './detalle-cliente.css',
})
export class DetalleCliente implements OnInit {

  cliente: Cliente | null = null;
  chivosVendidos: Chivo[] = [];
  chivosComprados: Chivo[] = [];
  loading = false;
  loadingChivos = false;
  errorMsg = '';
  clienteId = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private clienteService: ClienteService,
    private gestionService: GestionAnimalService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.clienteId = this.route.snapshot.paramMap.get('id') || '';
    if (this.clienteId) {
      this.cargarCliente();
      this.cargarChivos();
    }
  }

  cargarCliente() {
    this.loading = true;
    this.errorMsg = '';

    this.clienteService.getCliente(this.clienteId).subscribe({
      next: (data) => {
        this.cliente = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando información del cliente.';
        this.loading = false;
      }
    });
  }

  cargarChivos() {
    this.loadingChivos = true;
    
    // Obtener todos los chivos
    this.gestionService.getTodosLosChivos().subscribe({
      next: (chivos) => {
        // Filtrar chivos vendidos a este cliente
        this.chivosVendidos = chivos.filter(
          c => c.vendido && c.clienteVenta === this.clienteId
        );
        
        // Filtrar chivos comprados a este cliente (proveedor)
        this.chivosComprados = chivos.filter(
          c => c.proveedorId === this.clienteId
        );
        
        this.loadingChivos = false;
      },
      error: (err) => {
        console.error(err);
        this.loadingChivos = false;
      }
    });
  }

  irEditar() {
    this.router.navigate(['/cliente/editar', this.clienteId]);
  }

  volver() {
    this.router.navigate(['/cliente']);
  }

  verDetalleChivo(chivoId: string) {
    this.router.navigate(['/gestion-animal/detalle', chivoId]);
  }

  calcularTotalVendido(): number {
    return this.chivosVendidos.reduce((sum, c) => sum + (c.precioVenta || 0), 0);
  }

  calcularTotalComprado(): number {
    return this.chivosComprados.reduce((sum, c) => sum + (c.precioCompra || 0), 0);
  }

  eliminar() {
    if (this.cliente) {
      this.alertService.confirmDelete(
        '¿Eliminar cliente?',
        `Se eliminará permanentemente a "${this.cliente.nombre}"`
      ).then((result) => {
        if (result.isConfirmed) {
          this.clienteService.eliminarCliente(this.clienteId).subscribe({
            next: () => {
              this.alertService.success('¡Cliente eliminado!', 'El cliente fue eliminado correctamente').then(() => {
                this.router.navigate(['/cliente']);
              });
            },
            error: (err) => {
              console.error(err);
              this.alertService.error('Error al eliminar', 'No se pudo eliminar el cliente');
            }
          });
        }
      });
    }
  }
}
