import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { GestionAnimalRoutingModule } from './gestion-animal-routing.module';
import { ListaAnimales } from './lista-animales/lista-animales';
import { DetalleAnimal } from './detalle-animal/detalle-animal';
import { RegistrarAnimal } from './registrar-animal/registrar-animal';
import { EditarAnimal } from './editar-animal/editar-animal';
import { VenderAnimal } from './vender-animal/vender-animal';
import { ComprarAnimalesComponent } from './comprar-animales/comprar-animales';
import { RegistrarNacimiento } from './registrar-nacimiento/registrar-nacimiento';
import { RegistrarMuerte } from './registrar-muerte/registrar-muerte';
import { MovimientosAnimal } from './movimientos-animal/movimientos-animal';
import { Dashboard } from './dashboard/dashboard';
import { LayoutComponent } from './layout/layout';

@NgModule({
  declarations: [
    ListaAnimales,
    DetalleAnimal,
    RegistrarAnimal,
    EditarAnimal,
    VenderAnimal,
    ComprarAnimalesComponent,
    RegistrarNacimiento,
    RegistrarMuerte,
    MovimientosAnimal,
    Dashboard,
    LayoutComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    GestionAnimalRoutingModule,
  ],
})
export class GestionAnimalModule {}
