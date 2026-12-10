import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StationData {
  private apiUrl = 'http://localhost:5001/api/v1.0';
  pageSize: number = 6;

  constructor(private http: HttpClient) { }

  getStations(page: number, search: string = '', zone: string = '') {
    let url = `${this.apiUrl}/stations?pn=${page}&ps=${this.pageSize}`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (zone) url += `&zone=${zone}`;
    return this.http.get<any>(url);
  }

  // every station (the API allows max 100 per page, so load 2 pages and join them)
  getAllStations() {
    return forkJoin([1, 2].map(pn =>
      this.http.get<any>(`${this.apiUrl}/stations?pn=${pn}&ps=100`)
    )).pipe(map(pages => pages.flatMap(page => page.data)));
  }

  // stations within the radius (1.5 km by default) that have at least one bike, nearest first
  getNearby(lat: number, lng: number, radius = 1500) {
    return this.http.get<any>(
      `${this.apiUrl}/stations/nearby?lat=${lat}&lng=${lng}&radius=${radius}&min_bikes=1`);
  }

  getStation(id: any) {
    return this.http.get<any>(`${this.apiUrl}/stations/${id}`);
  }

  reserveBike(bikeId: string) {
    // the token is added automatically by the interceptor
    return this.http.post<any>(`${this.apiUrl}/reservations`, { bike_id: bikeId });
  }
}