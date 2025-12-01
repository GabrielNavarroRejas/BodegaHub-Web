import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './perfil.html'
})
export class PerfilComponent {
  // ✅ CORREGIDO: Declarar currentUser$ después del constructor o usar el patrón correcto
  currentUser$;

  constructor(private authService: AuthService, private router: Router) {
    // ✅ Inicializar después de que el servicio esté disponible
    this.currentUser$ = this.authService.currentUser$;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
