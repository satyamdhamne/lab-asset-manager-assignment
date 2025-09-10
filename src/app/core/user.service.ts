import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { User } from '../models/user.model';
import { environment } from '../../environments/environment';

// Backend response interface (matches actual database schema)
export interface UserBackendResponse {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin';
  isActive: boolean;
  created_at: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private mapBackendToFrontend(backendUser: UserBackendResponse): User {
    return {
      id: backendUser.id.toString(),
      email: backendUser.email,
      firstName: backendUser.firstName,
      lastName: backendUser.lastName,
      role: backendUser.role,
      isActive: backendUser.isActive,
      createdAt: new Date(backendUser.created_at),
      updatedAt: new Date(backendUser.updatedAt)
    };
  }

  getUsers(): Observable<User[]> {
    return this.http.get<UserBackendResponse[]>(`${this.API_URL}/auth`).pipe(
      map(users => users.map(this.mapBackendToFrontend))
    );
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<UserBackendResponse>(`${this.API_URL}/auth/${id}`).pipe(
      map(this.mapBackendToFrontend)
    );
  }

  updateUserRole(id: string, role: 'user' | 'admin'): Observable<User> {
    return this.http.patch<{message: string, user: UserBackendResponse}>(`${this.API_URL}/auth/${id}/role`, { role }).pipe(
      map(response => this.mapBackendToFrontend(response.user))
    );
  }

  toggleUserStatus(id: string, isActive: boolean): Observable<User> {
    return this.http.patch<{message: string, user: UserBackendResponse}>(`${this.API_URL}/auth/${id}/status`, { isActive }).pipe(
      map(response => this.mapBackendToFrontend(response.user))
    );
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/auth/${id}`);
  }
}
