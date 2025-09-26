import { Routes } from '@angular/router';
import {Login} from './components/login/login';
import { Register } from './components/register/register';
import { Home } from './components/home/home';
import { AuthGuard } from './guards/auth-guard';
import { Plant } from './Pages/plant/plant';

export const routes: Routes = [
    {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },
  {
    path:'auth/login',
    component:Login,
  },
  {
    path:'auth/register',
    component:Register
  },
  {
    path:'home',
    component:Home,
    canActivate:[AuthGuard]
  },
  {
    path:'**',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  }
];
