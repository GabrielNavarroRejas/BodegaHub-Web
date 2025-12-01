import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  email: string;
  rol: string;
  nombre: string;
}

export interface UserInfo {
  email: string;
  rol: string;
  nombre: string;
  id: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';

  // ✅ AGREGA ESTAS PROPIEDADES
  private currentUserSubject = new BehaviorSubject<UserInfo | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  public get currentUser(): UserInfo | null {
    return this.currentUserSubject.value;
  }

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response));

        // ✅ ACTUALIZAR EL USUARIO ACTUAL
        this.currentUserSubject.next({
          email: response.email,
          rol: response.rol,
          nombre: response.nombre,
          id: 0
        });
      })
    );
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null); // ✅ LIMPIAR USUARIO
    this.router.navigate(['/login']);
  }

  // ✅ AGREGA ESTOS MÉTODOS
  getCurrentUser(): UserInfo | null {
    return this.currentUserSubject.value;
  }

  private loadUserFromStorage(): void {
  const userData = localStorage.getItem('user');
  if (userData) {
    try {
      const user = JSON.parse(userData);
      this.currentUserSubject.next({
        email: user.email,
        rol: user.rol,
        nombre: user.nombre,
        id: user.id || 0 // ✅ USA EL ID DEL BACKEND SI EXISTE
      });
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error);
      this.logout();
    }
  }
}
}
