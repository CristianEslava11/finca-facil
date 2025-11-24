import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EstadisticasRoutingModule } from './estadisticas-routing.module';
import { Dashboard } from './dashboard/dashboard';
import { DistribucionSexoEdad } from './distribucion-sexo-edad/distribucion-sexo-edad';
import { GraficaPoblacion } from './grafica-poblacion/grafica-poblacion';
import { Reportes } from './reportes/reportes';
import { LayoutEstadisticasComponent } from './layout-estadisticas/layout-estadisticas';


@NgModule({
  declarations: [
    LayoutEstadisticasComponent,
    Dashboard,
    DistribucionSexoEdad,
    GraficaPoblacion,
    Reportes
  ],
  imports: [
    CommonModule,
    EstadisticasRoutingModule
  ]
})
export class EstadisticasModule { }
