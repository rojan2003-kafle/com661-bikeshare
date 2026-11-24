import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class AdminData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  // totals + revenue by month/day, bike type and zone (one $facet query in the API)
  getRevenue(days: number, groupBy: string = 'month') {
    return this.http.get<any>(`${this.apiUrl}/admin/revenue?days=${days}&group_by=${groupBy}`);
  }

  // rides by hour and weekday, busiest hour, top 10 routes
  getAnalytics(days: number) {
    return this.http.get<any>(`${this.apiUrl}/admin/analytics?days=${days}`);
  }

  // stations under 20% / over 85% full and suggested bike moves
  getRebalancing() {
    return this.http.get<any>(`${this.apiUrl}/admin/rebalancing?low=20&high=85`);
  }
}