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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { ReservationService } from '../../../core/reservation.service';
import { Reservation, ReservationFilters } from '../../../models/reservation.model';

@Component({
  selector: 'app-reservation-list',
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
    MatDatepickerModule,
    MatNativeDateModule,
    MatTooltipModule
  ],
  templateUrl: './reservation-list.component.html',
  styleUrl: './reservation-list.component.scss'
})
export class ReservationListComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['asset', 'user', 'startDate', 'endDate', 'status', 'purpose', 'actions'];
  reservations: Reservation[] = [];
  filteredReservations: Reservation[] = [];
  isLoading = false;
  isAdmin = false;
  currentUserId: string | null = null;
  
  // Pagination
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  
  // Sorting
  sortField = 'startDate';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Filters
  filterForm: FormGroup;
  statuses = ['pending', 'approved', 'rejected', 'completed', 'cancelled'];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private reservationService: ReservationService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      status: [''],
      startDate: [''],
      endDate: ['']
    });
  }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.currentUserId = this.authService.getCurrentUser()?.id || null;
    this.loadReservations();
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

  private loadReservations(): void {
    this.isLoading = true;
    this.reservationService.getReservations()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (reservations: Reservation[]) => {
          this.reservations = reservations;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading reservations:', error);
          this.snackBar.open('Error loading reservations', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }


  private applyFilters(): void {
    const filters = this.filterForm.value;
    let filtered = [...this.reservations];

    // If not admin, only show user's own reservations
    if (!this.isAdmin && this.currentUserId) {
      filtered = filtered.filter(reservation => reservation.userId === this.currentUserId);
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(reservation =>
        reservation.asset?.name.toLowerCase().includes(searchTerm) ||
        reservation.user?.firstName.toLowerCase().includes(searchTerm) ||
        reservation.user?.lastName.toLowerCase().includes(searchTerm) ||
        reservation.purpose.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status) {
      filtered = filtered.filter(reservation => reservation.status === filters.status);
    }

    if (filters.startDate) {
      filtered = filtered.filter(reservation => 
        new Date(reservation.startDate) >= new Date(filters.startDate)
      );
    }

    if (filters.endDate) {
      filtered = filtered.filter(reservation => 
        new Date(reservation.endDate) <= new Date(filters.endDate)
      );
    }

    this.filteredReservations = filtered;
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
    this.sortReservations();
  }

  private sortReservations(): void {
    this.filteredReservations.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (this.sortField === 'asset') {
        aValue = a.asset?.name || '';
        bValue = b.asset?.name || '';
      } else if (this.sortField === 'user') {
        aValue = `${a.user?.firstName} ${a.user?.lastName}` || '';
        bValue = `${b.user?.firstName} ${b.user?.lastName}` || '';
      } else {
        aValue = (a as any)[this.sortField];
        bValue = (b as any)[this.sortField];
      }
      
      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getPaginatedReservations(): Reservation[] {
    const startIndex = this.pageIndex * this.pageSize;
    return this.filteredReservations.slice(startIndex, startIndex + this.pageSize);
  }

  viewReservation(reservation: Reservation): void {
    this.router.navigate(['/reservations', reservation.id]);
  }

  editReservation(reservation: Reservation): void {
    this.router.navigate(['/reservations', reservation.id, 'edit']);
  }

  cancelReservation(reservation: Reservation): void {
    console.log(`🔄 Frontend Component: Cancel button clicked for reservation ${reservation.id}`);
    if (confirm(`Are you sure you want to cancel this reservation?`)) {
      console.log(`🔄 Frontend Component: User confirmed cancellation`);
      this.isLoading = true;
      this.reservationService.cancelReservation(reservation.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackBar.open('Reservation cancelled successfully', 'Close', { duration: 3000 });
            this.loadReservations();
          },
          error: (error) => {
            console.error('Error cancelling reservation:', error);
            this.snackBar.open('Error cancelling reservation', 'Close', { duration: 3000 });
            this.isLoading = false;
          }
        });
    }
  }

  // Admin actions
  approveReservation(reservation: Reservation): void {
    console.log(`🔄 Frontend Component: Approve button clicked for reservation ${reservation.id}`);
    this.isLoading = true;
    this.reservationService.approveReservation(reservation.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Reservation approved successfully', 'Close', { duration: 3000 });
          this.loadReservations();
        },
        error: (error) => {
          console.error('Error approving reservation:', error);
          this.snackBar.open('Error approving reservation', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  rejectReservation(reservation: Reservation): void {
    console.log(`🔄 Frontend Component: Reject button clicked for reservation ${reservation.id}`);
    this.isLoading = true;
    this.reservationService.rejectReservation(reservation.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Reservation rejected successfully', 'Close', { duration: 3000 });
          this.loadReservations();
        },
        error: (error) => {
          console.error('Error rejecting reservation:', error);
          this.snackBar.open('Error rejecting reservation', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  completeReservation(reservation: Reservation): void {
    this.isLoading = true;
    this.reservationService.completeReservation(reservation.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Reservation completed successfully', 'Close', { duration: 3000 });
          this.loadReservations();
        },
        error: (error) => {
          console.error('Error completing reservation:', error);
          this.snackBar.open('Error completing reservation', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  addReservation(): void {
    this.router.navigate(['/reservations/new']);
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'approved': return 'primary';
      case 'pending': return 'accent';
      case 'cancelled': return 'warn';
      case 'completed': return 'primary';
      case 'rejected': return 'warn';
      default: return 'primary';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  canEdit(reservation: Reservation): boolean {
    if (this.isAdmin) return true;
    return reservation.userId === this.currentUserId && reservation.status === 'pending';
  }

  canCancel(reservation: Reservation): boolean {
    if (this.isAdmin) return true;
    return reservation.userId === this.currentUserId && 
           (reservation.status === 'pending' || reservation.status === 'approved');
  }

  // Admin action checks
  canApprove(reservation: Reservation): boolean {
    return this.isAdmin && reservation.status === 'pending';
  }

  canReject(reservation: Reservation): boolean {
    return this.isAdmin && reservation.status === 'pending';
  }

  canComplete(reservation: Reservation): boolean {
    return this.isAdmin && reservation.status === 'approved';
  }

  // Admin utility function
  triggerStatusUpdate(): void {
    this.isLoading = true;
    this.reservationService.triggerStatusUpdate()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open('Status update completed successfully', 'Close', { duration: 3000 });
          this.loadReservations();
        },
        error: (error) => {
          console.error('Error updating statuses:', error);
          this.snackBar.open('Error updating statuses', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }
}