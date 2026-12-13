import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Registro } from './features/auth/registro/registro';
import { Inicio } from './features/inicio/inicio';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'registro',
    component: Registro
  },

  {
    path: 'inicio',
    component: Inicio,
    canActivate: [authGuard]
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];
