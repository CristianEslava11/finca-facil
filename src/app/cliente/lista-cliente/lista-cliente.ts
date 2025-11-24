import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ClienteService, Cliente } from '../cliente.service.service';
import { AlertService } from '../../shared/alert.service';

@Component({
  selector: 'app-lista-cliente',
  standalone: false,
  templateUrl: './lista-cliente.html',
  styleUrl: './lista-cliente.css',
})
export class ListaCliente implements OnInit {

  clientes: Cliente[] = [];
  loading = false;
  errorMsg = '';
  
  // Paginación
  page = 1;
  perPage = 20;
  totalClientes = 0;
  totalPages = 0;

  constructor(
    private clienteService: ClienteService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.cargarClientes();
  }

  cargarClientes() {
    this.loading = true;
    this.errorMsg = '';
    
    this.clienteService.getClientes(this.page, this.perPage).subscribe({
      next: (response) => {
        this.clientes = response.clientes || [];
        this.totalClientes = response.total;
        this.totalPages = response.pages;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Error cargando la lista de clientes.';
        this.loading = false;
      }
    });
  }

  irDetalle(id: string) {
    this.router.navigate(['/cliente/detalle', id]);
  }

  irEditar(id: string) {
    this.router.navigate(['/cliente/editar', id]);
  }

  eliminarCliente(id: string, nombre: string) {
    this.alertService.confirmDelete(
      '¿Eliminar cliente?',
      `Se eliminará permanentemente a "${nombre}"`
    ).then((result) => {
      if (result.isConfirmed) {
        this.clienteService.eliminarCliente(id).subscribe({
          next: () => {
            this.alertService.success('¡Cliente eliminado!', `${nombre} fue eliminado correctamente`);
            this.cargarClientes();
          },
          error: (err) => {
            console.error(err);
            this.alertService.error('Error al eliminar', 'No se pudo eliminar el cliente');
          }
        });
      }
    });
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
      this.cargarClientes();
    }
  }

  prevPage() {
    if (this.page > 1) {
      this.page--;
      this.cargarClientes();
    }
  }
}
