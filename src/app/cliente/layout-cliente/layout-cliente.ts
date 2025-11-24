import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacionService } from '../../autenticacion/autenticacion-service.service';

@Component({
  selector: 'app-layout-cliente',
  standalone: false,
  templateUrl: './layout-cliente.html',
  styleUrls: ['./layout-cliente.css'],
})
export class LayoutClienteComponent implements OnInit {

  usuarioNombre = 'Usuario';

  constructor(
    private auth: AutenticacionService,
    private router: Router
  ) {}

  ngOnInit() {
    const raw = localStorage.getItem('user');
    if (raw) {
      try {
        const user = JSON.parse(raw);
        this.usuarioNombre = user.nombre || user.name || user.email || 'Usuario';
      } catch {}
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/autenticacion/login']);
  }
}
