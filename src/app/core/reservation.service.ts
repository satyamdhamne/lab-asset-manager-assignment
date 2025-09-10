import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Reservation, ReservationBackendResponse, ReservationFormData } from '../models/reservation.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private readonly API_URL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private mapBackendToFrontend(backendRes: ReservationBackendResponse): Reservation {
    return {
      id: backendRes.id.toString(),
      assetId: backendRes.asset_id.toString(),
      userId: backendRes.user_id.toString(),
      startDate: new Date(backendRes.start_date),
      endDate: new Date(backendRes.end_time),
      status: backendRes.status,
      purpose: backendRes.purpose,
      notes: backendRes.notes,
      createdAt: new Date(backendRes.created_at),
      updatedAt: new Date(backendRes.updated_at),
      asset: {
        id: backendRes.asset_id.toString(),
        name: backendRes.asset_name,
        category: backendRes.asset_category,
        location: backendRes.asset_location
      },
      user: {
        id: backendRes.user_id.toString(),
        firstName: backendRes.firstName,
        lastName: backendRes.lastName,
        email: backendRes.email
      },
    };
  }

  getReservations(): Observable<Reservation[]> {
    return this.http.get<ReservationBackendResponse[]>(`${this.API_URL}/reservations`).pipe(
      map(responses => responses.map(this.mapBackendToFrontend))
    );
  }


  getReservationById(id: string): Observable<Reservation> {
    return this.http.get<ReservationBackendResponse>(`${this.API_URL}/reservations/${id}`).pipe(
      map(this.mapBackendToFrontend)
    );
  }

  createReservation(reservationData: ReservationFormData): Observable<Reservation> {
    const payload = {
      asset_id: reservationData.assetId,
      start_date: reservationData.startDate.toISOString().split('T')[0],
      end_time: reservationData.endDate.toISOString().split('T')[0],
      purpose: reservationData.purpose,
      notes: reservationData.notes
    };
    return this.http.post<{message: string, reservation: ReservationBackendResponse}>(`${this.API_URL}/reservations`, payload).pipe(
      map(response => this.mapBackendToFrontend(response.reservation))
    );
  }

  updateReservation(id: string, reservationData: ReservationFormData): Observable<Reservation> {
    const payload = {
      asset_id: reservationData.assetId,
      start_date: reservationData.startDate.toISOString().split('T')[0],
      end_time: reservationData.endDate.toISOString().split('T')[0],
      purpose: reservationData.purpose,
      notes: reservationData.notes
    };
    return this.http.put<{message: string, reservation: ReservationBackendResponse}>(`${this.API_URL}/reservations/${id}`, payload).pipe(
      map(response => this.mapBackendToFrontend(response.reservation))
    );
  }

  deleteReservation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/reservations/${id}`);
  }

  // Admin-only actions
  approveReservation(id: string): Observable<Reservation> {
    console.log(`🔄 Frontend: Approving reservation ${id}`);
    console.log(`🔄 Frontend: Making request to ${this.API_URL}/reservations/${id}/approve`);
    return this.http.patch<ReservationBackendResponse>(`${this.API_URL}/reservations/${id}/approve`, {}).pipe(
      map(this.mapBackendToFrontend)
    );
  }

  rejectReservation(id: string): Observable<Reservation> {
    console.log(`🔄 Frontend: Rejecting reservation ${id}`);
    console.log(`🔄 Frontend: Making request to ${this.API_URL}/reservations/${id}/reject`);
    return this.http.patch<ReservationBackendResponse>(`${this.API_URL}/reservations/${id}/reject`, {}).pipe(
      map(this.mapBackendToFrontend)
    );
  }

  completeReservation(id: string): Observable<Reservation> {
    return this.http.patch<{message: string, reservation: ReservationBackendResponse}>(`${this.API_URL}/reservations/${id}/complete`, {}).pipe(
      map(response => this.mapBackendToFrontend(response.reservation))
    );
  }

  cancelReservation(id: string): Observable<Reservation> {
    console.log(`🔄 Frontend: Cancelling reservation ${id}`);
    console.log(`🔄 Frontend: Making request to ${this.API_URL}/reservations/${id}/cancel`);
    return this.http.patch<{message: string, reservation: ReservationBackendResponse}>(`${this.API_URL}/reservations/${id}/cancel`, {}).pipe(
      map(response => this.mapBackendToFrontend(response.reservation))
    );
  }

  triggerStatusUpdate(): Observable<any> {
    return this.http.post(`${this.API_URL}/reservations/update-statuses`, {});
  }
}