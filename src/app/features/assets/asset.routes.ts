import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/auth.guard';

export const assetRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./asset-list/asset-list.component').then(m => m.AssetListComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'new',
    loadComponent: () => import('./asset-form/asset-form.component').then(m => m.AssetFormComponent),
    canActivate: [AuthGuard]
  },
  {
    path: ':id',
    loadComponent: () => import('./asset-detail/asset-detail.component').then(m => m.AssetDetailComponent),
    canActivate: [AuthGuard]
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./asset-form/asset-form.component').then(m => m.AssetFormComponent),
    canActivate: [AuthGuard]
  }
];
