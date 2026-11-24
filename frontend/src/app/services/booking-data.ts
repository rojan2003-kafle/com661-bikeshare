import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class BookingData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // startAt is an ISO date-time in UTC, e.g. "2026-11-25T08:30:00.000Z"
  create(stationId: string, startAt: string, bikeType: string) {
    return this.http.post<any>(`${this.apiUrl}/bookings`,
                               { station_id: stationId, start_at: startAt, bike_type: bikeType });
  }

  getMine() {
    return this.http.get<any>(`${this.apiUrl}/bookings/mine`);
  }

  cancel(bookingId: string) {
    return this.http.patch<any>(`${this.apiUrl}/bookings/${bookingId}/cancel`, {});
  }

  // turns the booking into a normal 10-minute reservation
  collect(bookingId: string) {
    return this.http.post<any>(`${this.apiUrl}/bookings/${bookingId}/collect`, {});
  }
}