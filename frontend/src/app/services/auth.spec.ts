import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { Auth } from './auth';

const API = 'http://localhost:5001/api/v1.0';
const RIDER = { token: 'abc.def.ghi', user_id: 'U021', name: 'Rider Demo', role: 'rider' };

describe('Auth', () => {
  let service: Auth;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();          // no unexpected requests were made
    localStorage.clear();
  });

  it('should be created with nobody logged in', () => {
    expect(service).toBeTruthy();
    expect(service.user()).toBeNull();
  });

  it('logs in with Basic Auth and remembers the user', () => {
    service.login('rider@bikeshare.test', 'Rider123!').subscribe();

    const req = http.expectOne(`${API}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe('Basic ' + btoa('rider@bikeshare.test:Rider123!'));
    req.flush(RIDER);

    expect(service.user()).toEqual(RIDER);
    expect(JSON.parse(localStorage.getItem('user')!)).toEqual(RIDER);
  });

  it('does not log in when the API refuses the password', () => {
    service.login('rider@bikeshare.test', 'wrong').subscribe({ error: () => {} });
    http.expectOne(`${API}/auth/login`).flush({ error: 'Incorrect email or password' },
                                              { status: 401, statusText: 'Unauthorized' });
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('sends the registration details in the request body', () => {
    service.register('New Rider', 'new@example.com', 'Passw0rd1').subscribe();
    const req = http.expectOne(`${API}/auth/register`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'New Rider', email: 'new@example.com', password: 'Passw0rd1' });
    req.flush({ message: 'Account created' });
  });

  it('logs out on the API and forgets the user in the browser', () => {
    service.login('rider@bikeshare.test', 'Rider123!').subscribe();
    http.expectOne(`${API}/auth/login`).flush(RIDER);

    service.logout();

    const req = http.expectOne(`${API}/auth/logout`);
    expect(req.request.headers.get('x-access-token')).toBe(RIDER.token);
    req.flush({ message: 'Logged out' });
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('restores the user saved by an earlier visit', () => {
    localStorage.setItem('user', JSON.stringify(RIDER));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    expect(TestBed.inject(Auth).user()).toEqual(RIDER);
    http = TestBed.inject(HttpTestingController);
  });
});
