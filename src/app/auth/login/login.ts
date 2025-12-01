import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule], // ← Agregado RouterModule
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  // ⚠️ REMOVED providers: [AuthService] - Esto creaba una nueva instancia
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      console.log('📤 Enviando login:', this.loginForm.value);

      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.loading = false;
          console.log('✅ Login exitoso:', response);

          // ✅ Verificar que el usuario se guardó correctamente
          const storedUser = localStorage.getItem('user');
          console.log('📝 Usuario en localStorage:', storedUser);

          // ✅ Redirección inmediata SIN delay
          this.redirectByRole(response.rol);
        },
        error: (error) => {
          this.loading = false;
          console.error('❌ Error en login:', error);

          if (error.status === 401) {
            this.errorMessage = 'Credenciales incorrectas';
          } else if (error.status === 0) {
            this.errorMessage = 'Error de conexión con el servidor';
          } else {
            this.errorMessage = error.error?.message || 'Error al iniciar sesión';
          }
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      this.loginForm.markAllAsTouched();
    }
  }

  private redirectByRole(rol: string): void {
    console.log('🎯 Redirigiendo por rol:', rol);

    switch(rol.toUpperCase()) {
      case 'ADMIN':
        this.router.navigate(['/admin-bodegas']);
        break;
      case 'BODEGUERO':
        this.router.navigate(['/bodeguero-dashboard']);
        break;
      case 'CLIENTE':
        this.router.navigate(['/catalogo']);
        break;
      default:
        console.warn('⚠️ Rol no reconocido:', rol);
        this.router.navigate(['/inicio']);
    }
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }
}
