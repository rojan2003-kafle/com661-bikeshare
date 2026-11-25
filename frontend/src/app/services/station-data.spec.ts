import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { StationData } from './station-data';

const API = 'http://localhost:5001/api/v1.0';

describe('StationData', () => {
  let service: StationData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(StationData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('asks for one page of stations', () => {
    service.getStations(2).subscribe();
    const req = http.expectOne(`${API}/stations?pn=2&ps=6`);
    expect(req.request.method).toBe('GET');
    req.flush({ data: [], total_pages: 0 });
  });

  it('adds the search text (safely encoded) and the zone to the query string', () => {
    service.getStations(1, "King's Cross", 'central').subscribe();
    http.expectOne(`${API}/stations?pn=1&ps=6&search=King's%20Cross&zone=central`).flush({ data: [] });
  });

  it('joins two pages of 100 into one list for the map', () => {
    let stations: any[] = [];
    service.getAllStations().subscribe(list => stations = list);
    http.expectOne(`${API}/stations?pn=1&ps=100`).flush({ data: [{ station_id: 'ST001' }, { station_id: 'ST002' }] });
    http.expectOne(`${API}/stations?pn=2&ps=100`).flush({ data: [{ station_id: 'ST101' }] });
    expect(stations.map(s => s.station_id)).toEqual(['ST001', 'ST002', 'ST101']);
  });

  it('finds stations near a location', () => {
    service.getNearby(51.5, -0.12).subscribe();
    http.expectOne(`${API}/stations/nearby?lat=51.5&lng=-0.12&radius=1500&min_bikes=1`).flush([]);
  });

  it('reserves a bike with a POST', () => {
    service.reserveBike('BK0004').subscribe();
    const req = http.expectOne(`${API}/reservations`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ bike_id: 'BK0004' });
    req.flush({});
  });
});
