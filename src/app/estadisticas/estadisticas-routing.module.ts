import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { DistribucionSexoEdad } from './distribucion-sexo-edad/distribucion-sexo-edad';
import { GraficaPoblacion } from './grafica-poblacion/grafica-poblacion';
import { Reportes } from './reportes/reportes';
import { LayoutEstadisticasComponent } from './layout-estadisticas/layout-estadisticas';
import { AuthGuard } from '../guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: LayoutEstadisticasComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', component: Dashboard },
      { path: 'dashboard', component: Dashboard },
      { path: 'sexo-edad', component: DistribucionSexoEdad },
      { path: 'poblacion', component: GraficaPoblacion },
      { path: 'reportes', component: Reportes },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EstadisticasRoutingModule {}
