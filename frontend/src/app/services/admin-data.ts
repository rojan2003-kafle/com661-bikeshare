import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AdminData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // ---------- dashboard ----------
  getRevenue(days: number, groupBy: string = 'month') {
    return this.http.get<any>(`${this.apiUrl}/admin/revenue?days=${days}&group_by=${groupBy}`);
  }

  getAnalytics(days: number) {
    return this.http.get<any>(`${this.apiUrl}/admin/analytics?days=${days}`);
  }

  getRebalancing() {
    return this.http.get<any>(`${this.apiUrl}/admin/rebalancing?low=20&high=85`);
  }

  // ---------- stations ----------
  addStation(station: any) {
    return this.http.post<any>(`${this.apiUrl}/stations`, station);
  }

  editStation(stationId: string, changes: any) {
    return this.http.put<any>(`${this.apiUrl}/stations/${stationId}`, changes);
  }

  deleteStation(stationId: string) {
    return this.http.delete(`${this.apiUrl}/stations/${stationId}`);
  }

  // ---------- bikes ----------
  // filters: { status, type, station_id, min_battery } - any can be left empty
  getBikes(page: number, pageSize: number, filters: any = {}) {
    let url = `${this.apiUrl}/bikes?pn=${page}&ps=${pageSize}`;
    for (const key of ['status', 'type', 'station_id', 'min_battery']) {
      if (filters[key] !== undefined && filters[key] !== '') {
        url += `&${key}=${encodeURIComponent(filters[key])}`;
      }
    }
    return this.http.get<any>(url);
  }

  addBike(bike: any) {
    return this.http.post<any>(`${this.apiUrl}/bikes`, bike);
  }

  // changes can include battery_level, status ('available' / 'under_repair') and station_id (to move it)
  editBike(bikeId: string, changes: any) {
    return this.http.put<any>(`${this.apiUrl}/bikes/${bikeId}`, changes);
  }

  deleteBike(bikeId: string) {
    return this.http.delete(`${this.apiUrl}/bikes/${bikeId}`);
  }
    // ---------- reviews (moderation) ----------
    getAllReviews(page: number, maxStars: string = '', search: string = '') {
      let url = `${this.apiUrl}/admin/reviews?pn=${page}&ps=10`;
      if (maxStars) url += `&max_stars=${maxStars}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      return this.http.get<any>(url);
    }

  // ---------- payments ----------
  refund(rentalId: string) {
    return this.http.post<any>(`${this.apiUrl}/payments/${rentalId}/refund`, {});
  }
}