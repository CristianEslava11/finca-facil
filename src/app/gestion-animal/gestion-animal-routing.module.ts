import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ListaAnimales } from './lista-animales/lista-animales';
import { RegistrarAnimal } from './registrar-animal/registrar-animal';
import { EditarAnimal } from './editar-animal/editar-animal';
import { VenderAnimal } from './vender-animal/vender-animal';
import { ComprarAnimalesComponent } from './comprar-animales/comprar-animales';
import { RegistrarNacimiento } from './registrar-nacimiento/registrar-nacimiento';
import { RegistrarMuerte } from './registrar-muerte/registrar-muerte';
import { DetalleAnimal } from './detalle-animal/detalle-animal';
import { MovimientosAnimal } from './movimientos-animal/movimientos-animal';
import { Dashboard } from './dashboard/dashboard';
import { LayoutComponent } from './layout/layout';
import { AuthGuard } from '../guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: Dashboard },
      { path: 'lista', component: ListaAnimales },
      { path: 'registrar', component: RegistrarAnimal },
      { path: 'comprar', component: ComprarAnimalesComponent },
      { path: 'nacimiento', component: RegistrarNacimiento },
      { path: 'muerte', component: RegistrarMuerte },
      { path: 'detalle/:id', component: DetalleAnimal },
      { path: 'editar/:id', component: EditarAnimal },
      { path: 'vender/:id', component: VenderAnimal },
      { path: 'movimientos/:id', component: MovimientosAnimal },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GestionAnimalRoutingModule {}
