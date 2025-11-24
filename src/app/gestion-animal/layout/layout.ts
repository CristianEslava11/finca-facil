import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacionService } from '../../autenticacion/autenticacion-service.service';

@Component({
  selector: 'app-gestion-layout',
  standalone: false,
  templateUrl: './layout.html',
  styleUrls: ['./layout.css'],
})
export class LayoutComponent implements OnInit {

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
        this.usuarioNombre = user.name || user.email || 'Usuario';
      } catch {}
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/autenticacion/login']);
  }
}
