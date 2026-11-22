import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class RentalData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  getCurrent() {
    return this.http.get<any>(`${this.apiUrl}/rentals/current`);
  }

  cancel(rentalId: string) {
    return this.http.patch<any>(`${this.apiUrl}/reservations/${rentalId}/cancel`, {});
  }

  unlock(rentalId: string) {
    return this.http.post<any>(`${this.apiUrl}/rentals/${rentalId}/unlock`, {});
  }
}