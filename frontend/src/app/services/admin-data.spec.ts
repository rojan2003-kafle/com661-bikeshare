import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { AdminData } from './admin-data';

const API = 'http://localhost:5001/api/v1.0';

describe('AdminData', () => {
  let service: AdminData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AdminData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('asks for revenue for a period, grouped by day or month', () => {
    service.getRevenue(30, 'day').subscribe();
    http.expectOne(`${API}/admin/revenue?days=30&group_by=day`);
  });

  it('only sends the bike filters that are filled in', () => {
    service.getBikes(1, 10, { status: 'available', type: '', station_id: 'ST001', min_battery: 50 }).subscribe();
    http.expectOne(`${API}/bikes?pn=1&ps=10&status=available&station_id=ST001&min_battery=50`);
  });

  it('adds, edits and deletes a station with POST, PUT and DELETE', () => {
    const station = { name: 'Test Dock', lat: 51.5, lng: -0.12, total_docks: 10, zone: 'central' };
    service.addStation(station).subscribe();
    const add = http.expectOne(`${API}/stations`);
    expect(add.request.method).toBe('POST');
    expect(add.request.body).toEqual(station);

    service.editStation('ST121', { total_docks: 12 }).subscribe();
    expect(http.expectOne(`${API}/stations/ST121`).request.method).toBe('PUT');

    service.deleteStation('ST121').subscribe();
    expect(http.expectOne(`${API}/stations/ST121`).request.method).toBe('DELETE');
  });

  it('moves a bike by editing its station', () => {
    service.editBike('BK0004', { station_id: 'ST002' }).subscribe();
    const req = http.expectOne(`${API}/bikes/BK0004`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ station_id: 'ST002' });
  });

  it('filters reviews by stars and encodes the search text', () => {
    service.getAllReviews(1, '2', 'flat tyre').subscribe();
    http.expectOne(`${API}/admin/reviews?pn=1&ps=10&max_stars=2&search=flat%20tyre`);
  });

  it('refunds a payment', () => {
    service.refund('R01565').subscribe();
    expect(http.expectOne(`${API}/payments/R01565/refund`).request.method).toBe('POST');
  });
});
