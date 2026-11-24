import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private apiUrl = 'http://localhost:5001/api/v1.0';
  user = signal<any>(this.loadUser());

  constructor(private http: HttpClient) { }

  private loadUser() {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  }

  register(name: string, email: string, password: string) {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, { name, email, password });
  }

  login(email: string, password: string) {
    // the API uses Basic Auth: "email:password" encoded in base64
    const headers = new HttpHeaders({
      Authorization: 'Basic ' + btoa(email + ':' + password)
    });
    return this.http.post<any>(`${this.apiUrl}/auth/login`, {}, { headers }).pipe(
      tap(response => {
        localStorage.setItem('user', JSON.stringify(response));
        this.user.set(response);
      })
    );
  }

  getProfile() {
    return this.http.get<any>(`${this.apiUrl}/auth/me`);
  }

  logout() {
    const token = this.user()?.token;
    if (token) {
      // tell the API to cancel the token (it goes on the blacklist)
      this.http.post(`${this.apiUrl}/auth/logout`, {},
        { headers: { 'x-access-token': token } }).subscribe({ error: () => {} });
    }
    this.clearSession();
  }

  // forget the user in the browser only (used when the token has expired)
  clearSession() {
    localStorage.removeItem('user');
    this.user.set(null);
  }
}