import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'autenticacion',
    loadChildren: () =>
      import('./autenticacion/autenticacion.module').then(
        (m) => m.AutenticacionModule
      ),
  },

  {
    path: 'cliente',
    loadChildren: () =>
      import('./cliente/cliente.module').then((m) => m.ClienteModule),
    canActivate: [AuthGuard],
  },

  {
    path: 'estadisticas',
    loadChildren: () =>
      import('./estadisticas/estadisticas.module').then(
        (m) => m.EstadisticasModule
      ),
    canActivate: [AuthGuard],
  },

  {
    path: 'gestion-animal',
    loadChildren: () =>
      import('./gestion-animal/gestion-animal.module').then(
        (m) => m.GestionAnimalModule
      ),
    canActivate: [AuthGuard],
  },

  // que la raíz vaya a login
  { path: '', redirectTo: 'autenticacion/login', pathMatch: 'full' },

  // cualquier otra ruta → login
  { path: '**', redirectTo: 'autenticacion/login' },
];
