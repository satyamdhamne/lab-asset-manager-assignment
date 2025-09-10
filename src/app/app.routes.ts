import { Routes } from '@angular/router';
import { AuthGuard, AdminGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/assets',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes)
  },
  {
    path: 'assets',
    loadChildren: () => import('./features/assets/asset.routes').then(m => m.assetRoutes),
    canActivate: [AuthGuard]
  },
  {
    path: 'reservations',
    loadChildren: () => import('./features/reservations/reservation.routes').then(m => m.reservationRoutes),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.adminRoutes),
    canActivate: [AdminGuard]
  },
  {
    path: '**',
    redirectTo: '/assets'
  }
];
