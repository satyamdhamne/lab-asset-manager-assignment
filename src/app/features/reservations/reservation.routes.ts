import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/auth.guard';

export const reservationRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./reservation-list/reservation-list.component').then(m => m.ReservationListComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'new',
    loadComponent: () => import('./reservation-form/reservation-form.component').then(m => m.ReservationFormComponent),
    canActivate: [AuthGuard]
  },
  {
    path: ':id',
    loadComponent: () => import('./reservation-detail/reservation-detail.component').then(m => m.ReservationDetailComponent),
    canActivate: [AuthGuard]
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./reservation-form/reservation-form.component').then(m => m.ReservationFormComponent),
    canActivate: [AuthGuard]
  }
];
