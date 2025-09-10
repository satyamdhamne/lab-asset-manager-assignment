import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { AssetService } from '../../../core/asset.service';
import { Asset, AssetFilters } from '../../../models/asset.model';

@Component({
  selector: 'app-asset-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatTooltipModule
  ],
  templateUrl: './asset-list.component.html',
  styleUrl: './asset-list.component.scss'
})
export class AssetListComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['name', 'category', 'location', 'status', 'actions'];
  assets: Asset[] = [];
  filteredAssets: Asset[] = [];
  isLoading = false;
  isAdmin = false;
  
  // Pagination
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  
  // Sorting
  sortField = 'name';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  // Filters
  filterForm: FormGroup;
  categories: string[] = ['Equipment', 'Furniture', 'Electronics', 'Tools', 'Other'];
  locations: string[] = ['Lab A', 'Lab B', 'Lab C', 'Storage Room', 'Office'];
  statuses = ['available', 'reserved', 'maintenance', 'out_of_service'];
  // conditions = ['excellent', 'good', 'fair', 'poor'];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private assetService: AssetService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      category: [''],
      location: [''],
      status: [''],
      condition: ['']
    });
  }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.loadAssets();
    this.setupFilterSubscription();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupFilterSubscription(): void {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.applyFilters();
      });
  }

  private loadAssets(): void {
    this.isLoading = true;
    this.assetService.getAssets()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (assets) => {
          this.assets = assets;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading assets:', error);
          this.snackBar.open('Error loading assets', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  private applyFilters(): void {
    const filters = this.filterForm.value;
    let filtered = [...this.assets];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(asset =>
        asset.name.toLowerCase().includes(searchTerm) ||
        asset.description.toLowerCase().includes(searchTerm) ||
        asset.serialNumber?.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.category) {
      filtered = filtered.filter(asset => asset.category === filters.category);
    }

    if (filters.location) {
      filtered = filtered.filter(asset => asset.location === filters.location);
    }

    if (filters.status) {
      filtered = filtered.filter(asset => asset.status === filters.status);
    }

    if (filters.condition) {
      filtered = filtered.filter(asset => asset.condition === filters.condition);
    }

    this.filteredAssets = filtered;
    this.totalItems = filtered.length;
    this.pageIndex = 0;
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  onSortChange(sort: Sort): void {
    this.sortField = sort.active;
    this.sortDirection = sort.direction as 'asc' | 'desc';
    this.sortAssets();
  }

  private sortAssets(): void {
    this.filteredAssets.sort((a, b) => {
      const aValue = (a as any)[this.sortField];
      const bValue = (b as any)[this.sortField];
      
      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getPaginatedAssets(): Asset[] {
    const startIndex = this.pageIndex * this.pageSize;
    return this.filteredAssets.slice(startIndex, startIndex + this.pageSize);
  }

  viewAsset(asset: Asset): void {
    this.router.navigate(['/assets', asset.id]);
  }

  editAsset(asset: Asset): void {
    this.router.navigate(['/assets', asset.id, 'edit']);
  }

  deleteAsset(asset: Asset): void {
    // Implement delete functionality
    this.snackBar.open(`Delete functionality for ${asset.name} would be implemented here`, 'Close', { duration: 3000 });
  }

  addAsset(): void {
    this.router.navigate(['/assets/new']);
  }

  clearFilters(): void {
    this.filterForm.reset();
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
}
