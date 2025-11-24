import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Login } from './login/login';
import { PerfilUsuario } from './perfil-usuario/perfil-usuario';
import { RegistroUsuario } from './registro-usuario/registro-usuario';

const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'perfil', component: PerfilUsuario },
  { path: 'registro', component: RegistroUsuario },
  //autenticacion redirija a /autenticacion/login
  { path: '', redirectTo: 'login', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AutenticacionRoutingModule {}
