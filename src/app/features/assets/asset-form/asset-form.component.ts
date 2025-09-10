import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { AssetService } from '../../../core/asset.service';
import { Asset, AssetFormData } from '../../../models/asset.model';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './asset-form.component.html',
  styleUrl: './asset-form.component.scss'
})
export class AssetFormComponent implements OnInit, OnDestroy {
  assetForm: FormGroup;
  isLoading = false;
  isEditMode = false;
  assetId: string | null = null;
  private destroy$ = new Subject<void>();

  categories: string[] = ['Equipment', 'Furniture', 'Electronics', 'Tools', 'Other'];
  locations: string[] = ['Lab A', 'Lab B', 'Lab C', 'Storage Room', 'Office'];
  conditions = [
    { value: 'excellent', label: 'Excellent' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private assetService: AssetService,
    private snackBar: MatSnackBar
  ) {
    this.assetForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      location: ['', Validators.required],
      condition: ['', Validators.required],
      purchaseDate: ['', Validators.required],
      serialNumber: [''],
      model: [''],
      manufacturer: [''],
      ip_address: ['', [Validators.required, Validators.pattern(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/)]]
    });
  }

  ngOnInit(): void {
    // Check if user is admin
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/assets']);
      return;
    }

    this.assetId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.assetId;

    if (this.isEditMode) {
      this.loadAsset();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadAsset(): void {
    if (!this.assetId) return;

    this.isLoading = true;
    this.assetService.getAssetById(this.assetId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (asset) => {
          this.assetForm.patchValue({
            name: asset.name,
            description: asset.description,
            category: asset.category,
            location: asset.location,
            condition: asset.condition,
            purchaseDate: asset.purchaseDate,
            serialNumber: asset.serialNumber,
            model: asset.model,
            manufacturer: asset.manufacturer,
            ip_address: asset.ip_address
          });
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

  onSubmit(): void {
    if (this.assetForm.valid) {
      this.isLoading = true;
      const formData: AssetFormData = this.assetForm.value;

      const operation = this.isEditMode 
        ? this.assetService.updateAsset(this.assetId!, formData)
        : this.assetService.createAsset(formData);

      operation
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (asset) => {
            this.isLoading = false;
            const action = this.isEditMode ? 'updated' : 'created';
            this.snackBar.open(`Asset ${action} successfully!`, 'Close', { duration: 3000 });
            this.router.navigate(['/assets']);
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error saving asset:', error);
            const errorMessage = error.error?.message || 'Error saving asset';
            this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.assetForm.controls).forEach(key => {
      const control = this.assetForm.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.assetForm.get(fieldName);
    if (control?.hasError('required')) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    }
    if (control?.hasError('minlength')) {
      const requiredLength = control.errors?.['minlength'].requiredLength;
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${requiredLength} characters long`;
    }
    if (control?.hasError('pattern') && fieldName === 'ip_address') {
      return 'Please enter a valid IP address (e.g., 192.168.1.100)';
    }
    return '';
  }

  cancel(): void {
    this.router.navigate(['/assets']);
  }
}
