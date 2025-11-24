import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacionService } from '../../autenticacion/autenticacion-service.service';

@Component({
  selector: 'app-layout-estadisticas',
  standalone: false,
  templateUrl: './layout-estadisticas.html',
  styleUrls: ['./layout-estadisticas.css'],
})
export class LayoutEstadisticasComponent implements OnInit {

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
