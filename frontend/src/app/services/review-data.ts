import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ReviewData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  getReviews(stationId: string) {
    return this.http.get<any>(`${this.apiUrl}/stations/${stationId}/reviews`);
  }

  addReview(stationId: string, stars: number, comment: string) {
    return this.http.post<any>(`${this.apiUrl}/stations/${stationId}/reviews`, { stars, comment });
  }

  deleteReview(stationId: string, reviewId: string) {
    return this.http.delete(`${this.apiUrl}/stations/${stationId}/reviews/${reviewId}`);
  }
}