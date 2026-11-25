import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';

import { authInterceptor } from './auth-interceptor';
import { Auth } from '../services/auth';

const API = 'http://localhost:5001/api/v1.0';

describe('authInterceptor', () => {
  let client: HttpClient;
  let http: HttpTestingController;
  let auth: Auth;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])]
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(Auth);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('adds the token to requests for our API when logged in', () => {
    auth.user.set({ token: 'secret-token', role: 'rider' });
    client.get(`${API}/rentals/current`).subscribe();
    expect(http.expectOne(`${API}/rentals/current`).request.headers.get('x-access-token')).toBe('secret-token');
  });

  it('sends no token when nobody is logged in', () => {
    client.get(`${API}/stations`).subscribe();
    expect(http.expectOne(`${API}/stations`).request.headers.has('x-access-token')).toBe(false);
  });

  it('never sends the token to outside services such as the routing service', () => {
    auth.user.set({ token: 'secret-token', role: 'rider' });
    const outside = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/0,51;0,51';
    client.get(outside).subscribe();
    expect(http.expectOne(outside).request.headers.has('x-access-token')).toBe(false);
  });

  it('logs the user out and opens the login page when the token has expired', () => {
    auth.user.set({ token: 'old-token', role: 'rider' });
    client.get(`${API}/rentals/current`).subscribe({ error: () => {} });
    http.expectOne(`${API}/rentals/current`).flush({ error: 'Token has expired' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.user()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], { queryParams: { reason: 'expired' } });
  });

  it('leaves the user logged in for other errors such as 409', () => {
    auth.user.set({ token: 'good-token', role: 'rider' });
    client.post(`${API}/reservations`, {}).subscribe({ error: () => {} });
    http.expectOne(`${API}/reservations`).flush({ error: 'Bike taken' }, { status: 409, statusText: 'Conflict' });

    expect(auth.user()).not.toBeNull();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
