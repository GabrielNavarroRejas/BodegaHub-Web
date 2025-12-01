// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';

import { AppComponent } from './app/app';
import { authInterceptor } from './app/interceptors/auth.interceptors';
import { authGuard } from './app/guards/auth.guard';

const routes = [
  {
    path: '',
    redirectTo: 'inicio',
    pathMatch: 'full' as const
  },
  {
    path: 'login',
    loadComponent: () => import('./app/auth/login/login').then(c => c.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./app/auth/register/register').then(c => c.RegisterComponent)
  },
  {
    path: 'inicio',
    loadComponent: () => import('./app/pages/inicio/inicio').then(c => c.InicioComponent)
  },
  {
    path: 'catalogo',
    loadComponent: () => import('./app/pages/catalogo/catalogo').then(c => c.CatalogoComponent)
  },
  {
    path: 'bodegas',
    loadComponent: () => import('./app/pages/bodegas/bodegas').then(c => c.BodegasComponent)
  },
  {
    path: 'contacto',
    loadComponent: () => import('./app/pages/contacto/contacto').then(c => c.ContactComponent)
  },
  // ✅ AGREGAR RUTA DEL PERFIL
  {
    path: 'perfil',
    loadComponent: () => import('./app/pages/perfil/perfil').then(c => c.PerfilComponent)
  },
  {
    path: '**',
    redirectTo: 'inicio'
  }
];

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([authInterceptor])),
    provideRouter(routes),
    importProvidersFrom(ReactiveFormsModule)
  ]
});
