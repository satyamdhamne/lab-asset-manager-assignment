import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { UserService } from '../../../core/user.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [
    CommonModule,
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
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.scss'
})
export class UserManagementComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['name', 'email', 'role', 'status', 'createdAt', 'actions'];
  users: User[] = [];
  filteredUsers: User[] = [];
  isLoading = false;
  
  // Pagination
  pageSize = 10;
  pageIndex = 0;
  totalItems = 0;
  
  // Sorting
  sortField = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Filters
  filterForm: FormGroup;
  roles = ['user', 'admin'];
  statuses = ['active', 'inactive'];
  
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      role: [''],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.loadUsers();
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

  private loadUsers(): void {
    this.isLoading = true;
    this.userService.getUsers()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (users) => {
          this.users = users;
          this.applyFilters();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading users:', error);
          this.snackBar.open('Error loading users', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  private applyFilters(): void {
    const filters = this.filterForm.value;
    let filtered = [...this.users];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(user =>
        user.firstName.toLowerCase().includes(searchTerm) ||
        user.lastName.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.role) {
      filtered = filtered.filter(user => user.role === filters.role);
    }

    if (filters.status) {
      const isActive = filters.status === 'active';
      filtered = filtered.filter(user => user.isActive === isActive);
    }

    this.filteredUsers = filtered;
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
    this.sortUsers();
  }

  private sortUsers(): void {
    this.filteredUsers.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (this.sortField === 'name') {
        aValue = `${a.firstName} ${a.lastName}`;
        bValue = `${b.firstName} ${b.lastName}`;
      } else {
        aValue = (a as any)[this.sortField];
        bValue = (b as any)[this.sortField];
      }
      
      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  getPaginatedUsers(): User[] {
    const startIndex = this.pageIndex * this.pageSize;
    return this.filteredUsers.slice(startIndex, startIndex + this.pageSize);
  }

  promoteToAdmin(user: User): void {
    this.isLoading = true;
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    this.userService.updateUserRole(user.id, newRole)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snackBar.open(`User role updated to ${newRole}`, 'Close', { duration: 3000 });
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error updating user role:', error);
          this.snackBar.open('Error updating user role', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  toggleUserStatus(user: User): void {
    this.isLoading = true;
    this.userService.toggleUserStatus(user.id, !user.isActive)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          const action = user.isActive ? 'deactivated' : 'activated';
          this.snackBar.open(`User ${action} successfully`, 'Close', { duration: 3000 });
          this.loadUsers();
        },
        error: (error) => {
          console.error('Error updating user status:', error);
          this.snackBar.open('Error updating user status', 'Close', { duration: 3000 });
          this.isLoading = false;
        }
      });
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}? This action cannot be undone.`)) {
      this.isLoading = true;
      this.userService.deleteUser(user.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snackBar.open('User deleted successfully', 'Close', { duration: 3000 });
            this.loadUsers();
          },
          error: (error) => {
            console.error('Error deleting user:', error);
            this.snackBar.open('Error deleting user', 'Close', { duration: 3000 });
            this.isLoading = false;
          }
        });
    }
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  getRoleColor(role: string): string {
    return role === 'admin' ? 'warn' : 'primary';
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'primary' : 'warn';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString();
  }

  canModifyUser(user: User): boolean {
    const currentUser = this.authService.getCurrentUser();
    console.log('canModifyUser - Current user:', currentUser);
    console.log('canModifyUser - Target user:', user);
    console.log('canModifyUser - Can modify:', currentUser?.id !== user.id);
    return currentUser?.id !== user.id;
  }

  isCurrentUser(user: User): boolean {
    const currentUser = this.authService.getCurrentUser();
    console.log('isCurrentUser - Current user:', currentUser);
    console.log('isCurrentUser - Target user:', user);
    console.log('isCurrentUser - Is current user:', currentUser?.id === user.id);
    return currentUser?.id === user.id;
  }
}
