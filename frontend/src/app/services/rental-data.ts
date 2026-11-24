import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RentalData {
  private apiUrl = 'http://localhost:5001/api/v1.0';
  pageSize = 5;

  constructor(private http: HttpClient) { }

  getCurrent() {
    return this.http.get<any>(`${this.apiUrl}/rentals/current`);
  }

  // walk-up hire: unlock an available bike straight away, without reserving
  rideNow(bikeId: string) {
    return this.http.post<any>(`${this.apiUrl}/rentals`, { bike_id: bikeId });
  }

  cancel(rentalId: string) {
    return this.http.patch<any>(`${this.apiUrl}/reservations/${rentalId}/cancel`, {});
  }

  unlock(rentalId: string) {
    return this.http.post<any>(`${this.apiUrl}/rentals/${rentalId}/unlock`, {});
  }

  returnBike(rentalId: string, endStationId: string) {
    return this.http.post<any>(`${this.apiUrl}/rentals/${rentalId}/return`,
                               { end_station_id: endStationId });
  }

  // all stations for the return dropdown (the API allows max 100 per page, so load 2 pages)
  getStationsForReturn() {
    return forkJoin([1, 2].map(pn =>
      this.http.get<any>(`${this.apiUrl}/stations?pn=${pn}&ps=100`)
    )).pipe(map(pages => pages.flatMap(page => page.data)));
  }

  // my past rides, newest first, plus totals
  getHistory(page: number) {
    return this.http.get<any>(`${this.apiUrl}/rentals/history?pn=${page}&ps=${this.pageSize}`);
  }

  getRental(rentalId: string) {
    return this.http.get<any>(`${this.apiUrl}/rentals/${rentalId}`);
  }

  // pay with one of the API's test payment methods (e.g. pm_card_visa)
  pay(rentalId: string, paymentMethod: string) {
    return this.http.post<any>(`${this.apiUrl}/payments/create`,
                               { rental_id: rentalId, payment_method: paymentMethod });
  }

  getPayment(rentalId: string) {
    return this.http.get<any>(`${this.apiUrl}/payments/${rentalId}`);
  }
}