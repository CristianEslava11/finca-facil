import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { ClienteRoutingModule } from './cliente-routing.module';
import { ListaCliente } from './lista-cliente/lista-cliente';
import { DetalleCliente } from './detalle-cliente/detalle-cliente';
import { EditarCliente } from './editar-cliente/editar-cliente';
import { CrearCliente } from './crear-cliente/crear-cliente';
import { LayoutClienteComponent } from './layout-cliente/layout-cliente';


@NgModule({
  declarations: [
    LayoutClienteComponent,
    ListaCliente,
    DetalleCliente,
    EditarCliente,
    CrearCliente
  ],
  imports: [
    CommonModule,
    ClienteRoutingModule,
    ReactiveFormsModule
  ]
})
export class ClienteModule { }
