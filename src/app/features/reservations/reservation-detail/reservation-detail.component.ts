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
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../../core/auth.service';
import { ReservationService } from '../../../core/reservation.service';
import { Reservation } from '../../../models/reservation.model';

@Component({
  selector: 'app-reservation-detail',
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
    MatDividerModule
  ],
  templateUrl: './reservation-detail.component.html',
  styleUrl: './reservation-detail.component.scss'
})
export class ReservationDetailComponent implements OnInit, OnDestroy {
  reservation: Reservation | null = null;
  isLoading = false;
  isAdmin = false;
  currentUserId: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private reservationService: ReservationService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.currentUserId = this.authService.getCurrentUser()?.id || null;
    this.loadReservation();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadReservation(): void {
    this.isLoading = true;
    const reservationId = this.route.snapshot.paramMap.get('id');
    
    if (!reservationId) {
      this.router.navigate(['/reservations']);
      return;
    }

    this.reservationService.getReservationById(reservationId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (reservation: Reservation) => {
          this.reservation = reservation;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading reservation:', error);
          this.snackBar.open('Error loading reservation', 'Close', { duration: 3000 });
          this.router.navigate(['/reservations']);
          this.isLoading = false;
        }
      });
  }


  editReservation(): void {
    this.router.navigate(['/reservations', this.reservation?.id, 'edit']);
  }

  cancelReservation(): void {
    if (!this.reservation) return;

    if (confirm(`Are you sure you want to cancel this reservation?`)) {
      this.isLoading = true;
      this.reservationService.cancelReservation(this.reservation.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackBar.open('Reservation cancelled successfully', 'Close', { duration: 3000 });
            this.router.navigate(['/reservations']);
          },
          error: (error) => {
            console.error('Error cancelling reservation:', error);
            this.snackBar.open('Error cancelling reservation', 'Close', { duration: 3000 });
            this.isLoading = false;
          }
        });
    }
  }

  goBack(): void {
    this.router.navigate(['/reservations']);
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

  canEdit(): boolean {
    if (this.isAdmin) return true;
    return this.reservation?.userId === this.currentUserId && this.reservation?.status === 'pending';
  }

  canCancel(): boolean {
    if (this.isAdmin) return true;
    return this.reservation?.userId === this.currentUserId && 
           (this.reservation?.status === 'pending' || this.reservation?.status === 'approved');
  }
}