import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { AssetService } from '../../../core/asset.service';
import { Asset } from '../../../models/asset.model';

@Component({
  selector: 'app-asset-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatDialogModule
  ],
  templateUrl: './asset-detail.component.html',
  styleUrl: './asset-detail.component.scss'
})
export class AssetDetailComponent implements OnInit, OnDestroy {
  asset: Asset | null = null;
  isLoading = false;
  isAdmin = false;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private assetService: AssetService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.loadAsset();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadAsset(): void {
    this.isLoading = true;
    const assetId = this.route.snapshot.paramMap.get('id');
    
    if (!assetId) {
      this.router.navigate(['/assets']);
      return;
    }

    this.assetService.getAssetById(assetId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (asset) => {
          this.asset = asset;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading asset:', error);
          this.snackBar.open('Error loading asset', 'Close', { duration: 3000 });
          this.router.navigate(['/assets']);
          this.isLoading = false;
        }
      });
  }

  editAsset(): void {
    this.router.navigate(['/assets', this.asset?.id, 'edit']);
  }

  deleteAsset(): void {
    // Implement delete functionality
    this.snackBar.open(`Delete functionality for ${this.asset?.name} would be implemented here`, 'Close', { duration: 3000 });
  }

  createReservation(): void {
    this.router.navigate(['/reservations/new'], { 
      queryParams: { assetId: this.asset?.id } 
    });
  }

  goBack(): void {
    this.router.navigate(['/assets']);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'available': return 'primary';
      case 'reserved': return 'accent';
      case 'maintenance': return 'warn';
      case 'out_of_service': return 'warn';
      default: return 'primary';
    }
  }

  getConditionColor(condition: string): string {
    switch (condition) {
      case 'excellent': return 'primary';
      case 'good': return 'accent';
      case 'fair': return 'warn';
      case 'poor': return 'warn';
      default: return 'primary';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  canReserve(): boolean {
    return this.asset?.status === 'available';
  }
}
