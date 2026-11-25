import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { BookingData } from './booking-data';

const API = 'http://localhost:5001/api/v1.0';

describe('BookingData', () => {
  let service: BookingData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(BookingData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('creates a booking with the station, time and bike type', () => {
    service.create('ST001', '2026-12-01T08:30:00.000Z', 'electric').subscribe();
    const req = http.expectOne(`${API}/bookings`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ station_id: 'ST001', start_at: '2026-12-01T08:30:00.000Z', bike_type: 'electric' });
    req.flush({});
  });

  it('loads my bookings', () => {
    service.getMine().subscribe();
    expect(http.expectOne(`${API}/bookings/mine`).request.method).toBe('GET');
  });

  it('cancels with PATCH and collects with POST', () => {
    service.cancel('B00001').subscribe();
    expect(http.expectOne(`${API}/bookings/B00001/cancel`).request.method).toBe('PATCH');
    service.collect('B00001').subscribe();
    expect(http.expectOne(`${API}/bookings/B00001/collect`).request.method).toBe('POST');
  });
});
