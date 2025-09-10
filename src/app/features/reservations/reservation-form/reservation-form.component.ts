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
import { ReservationService } from '../../../core/reservation.service';
import { ReservationFormData, Reservation } from '../../../models/reservation.model';
import { Asset } from '../../../models/asset.model';

@Component({
  selector: 'app-reservation-form',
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
  templateUrl: './reservation-form.component.html',
  styleUrl: './reservation-form.component.scss'
})
export class ReservationFormComponent implements OnInit, OnDestroy {
  reservationForm: FormGroup;
  isLoading = false;
  isEditMode = false;
  reservationId: string | null = null;
  availableAssets: Asset[] = [];
  minDate: Date = new Date();
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private assetService: AssetService,
    private reservationService: ReservationService,
    private snackBar: MatSnackBar
  ) {
    // Set minDate to today
    this.minDate.setHours(0, 0, 0, 0);
    
    this.reservationForm = this.fb.group({
      assetId: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      purpose: ['', [Validators.required, Validators.minLength(10)]],
      notes: ['']
    }, { validators: this.dateRangeValidator });

    // Listen to start date changes to update end date constraints
    this.reservationForm.get('startDate')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(startDate => {
        if (startDate) {
          // Reset end date if it's before or equal to start date
          const endDate = this.reservationForm.get('endDate')?.value;
          if (endDate && endDate <= startDate) {
            this.reservationForm.patchValue({ endDate: null });
          }
        }
      });
  }

  ngOnInit(): void {
    this.reservationId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.reservationId;

    // Check for pre-selected asset from query params
    const assetId = this.route.snapshot.queryParamMap.get('assetId');
    if (assetId) {
      this.reservationForm.patchValue({ assetId });
    }

    this.loadAssets();
    if (this.isEditMode) {
      this.loadReservation();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  dateRangeValidator(form: FormGroup) {
    const startDate = form.get('startDate');
    const endDate = form.get('endDate');
    
    if (startDate && endDate && startDate.value && endDate.value) {
      const start = new Date(startDate.value);
      const end = new Date(endDate.value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (start < today) {
        startDate.setErrors({ pastDate: true });
        return { pastDate: true };
      }
      
      if (end <= start) {
        endDate.setErrors({ invalidRange: true });
        return { invalidRange: true };
      }
    }
    
    return null;
  }

  getMinEndDate(): Date {
    const startDate = this.reservationForm.get('startDate')?.value;
    if (startDate) {
      const minEndDate = new Date(startDate);
      minEndDate.setDate(minEndDate.getDate() + 1);
      return minEndDate;
    }
    return this.minDate;
  }

  private loadAssets(): void {
    this.isLoading = true;
    this.assetService.getAssets()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (assets) => {
          // Filter only available assets
          this.availableAssets = assets.filter(asset => asset.status === 'available');
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading assets:', error);
          this.snackBar.open('Error loading assets', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  private loadReservation(): void {
    if (!this.reservationId) return;

    this.isLoading = true;
    this.reservationService.getReservationById(this.reservationId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (reservation: Reservation) => {
          this.reservationForm.patchValue({
            assetId: reservation.assetId,
            startDate: reservation.startDate,
            endDate: reservation.endDate,
            purpose: reservation.purpose,
            notes: reservation.notes
          });
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading reservation:', error);
          this.snackBar.open('Error loading reservation', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  onSubmit(): void {
    if (this.reservationForm.valid) {
      this.isLoading = true;
      const formData: ReservationFormData = this.reservationForm.value;

      // Convert dates to proper format for backend
      const reservationData: ReservationFormData = {
        assetId: formData.assetId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        purpose: formData.purpose,
        notes: formData.notes || ''
      };

      const operation = this.isEditMode 
        ? this.reservationService.updateReservation(this.reservationId!, reservationData)
        : this.reservationService.createReservation(reservationData);

      operation
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response: Reservation) => {
            this.isLoading = false;
            const action = this.isEditMode ? 'updated' : 'created';
            this.snackBar.open(`Reservation ${action} successfully!`, 'Close', { duration: 3000 });
            this.router.navigate(['/reservations']);
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error saving reservation:', error);
            const errorMessage = error.error?.message || 'Error saving reservation';
            this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  private formatDateForBackend(date: Date): string {
    // Format date as YYYY-MM-DD for backend
    return date.toISOString().split('T')[0];
  }

  private markFormGroupTouched(): void {
    Object.keys(this.reservationForm.controls).forEach(key => {
      const control = this.reservationForm.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.reservationForm.get(fieldName);
    if (control?.hasError('required')) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} is required`;
    }
    if (control?.hasError('minlength')) {
      const requiredLength = control.errors?.['minlength'].requiredLength;
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)} must be at least ${requiredLength} characters long`;
    }
    if (control?.hasError('pastDate')) {
      return 'Start date cannot be in the past';
    }
    if (control?.hasError('invalidRange')) {
      return 'End date must be after start date';
    }
    return '';
  }

  cancel(): void {
    this.router.navigate(['/reservations']);
  }
}