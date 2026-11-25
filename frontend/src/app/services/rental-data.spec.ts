import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { RentalData } from './rental-data';

const API = 'http://localhost:5001/api/v1.0';

describe('RentalData', () => {
  let service: RentalData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RentalData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('hires a bike straight away (ride now)', () => {
    service.rideNow('BK0010').subscribe();
    const req = http.expectOne(`${API}/rentals`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ bike_id: 'BK0010' });
  });

  it('returns a bike to a chosen station', () => {
    service.returnBike('R01565', 'ST001').subscribe();
    const req = http.expectOne(`${API}/rentals/R01565/return`);
    expect(req.request.body).toEqual({ end_station_id: 'ST001' });
  });

  it('cancels a reservation with PATCH', () => {
    service.cancel('R01566').subscribe();
    expect(http.expectOne(`${API}/reservations/R01566/cancel`).request.method).toBe('PATCH');
  });

  it('asks for ride history five at a time', () => {
    service.getHistory(3).subscribe();
    http.expectOne(`${API}/rentals/history?pn=3&ps=5`);
  });

  it('pays for a ride with a test card', () => {
    service.pay('R01565', 'pm_card_visa').subscribe();
    const req = http.expectOne(`${API}/payments/create`);
    expect(req.request.body).toEqual({ rental_id: 'R01565', payment_method: 'pm_card_visa' });
  });
});
