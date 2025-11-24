import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaCliente } from './lista-cliente/lista-cliente';
import { DetalleCliente } from './detalle-cliente/detalle-cliente';
import { EditarCliente } from './editar-cliente/editar-cliente';
import { CrearCliente } from './crear-cliente/crear-cliente';
import { LayoutClienteComponent } from './layout-cliente/layout-cliente';
import { AuthGuard } from '../guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: LayoutClienteComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: ListaCliente },
      { path: 'crear', component: CrearCliente },
      { path: 'detalle/:id', component: DetalleCliente },
      { path: 'editar/:id', component: EditarCliente },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ClienteRoutingModule {}
