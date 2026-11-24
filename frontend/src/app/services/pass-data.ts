import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PassData {
  private apiUrl = 'http://localhost:5001/api/v1.0';

  constructor(private http: HttpClient) { }

  getPlans() {
    return this.http.get<any>(`${this.apiUrl}/passes/plans`);
  }

  getMine() {
    return this.http.get<any>(`${this.apiUrl}/passes/mine`);
  }

  buy(plan: string, paymentMethod: string) {
    return this.http.post<any>(`${this.apiUrl}/passes/buy`,
                               { plan: plan, payment_method: paymentMethod });
  }
}