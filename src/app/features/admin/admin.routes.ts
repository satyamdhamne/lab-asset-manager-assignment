import { Routes } from '@angular/router';
import { AdminGuard } from '../../core/auth.guard';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./user-management/user-management.component').then(m => m.UserManagementComponent),
    canActivate: [AdminGuard]
  }
];
