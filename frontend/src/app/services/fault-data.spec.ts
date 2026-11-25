import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { FaultData } from './fault-data';

describe('FaultData', () => {
  let service: FaultData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(FaultData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('reports a fault with the bike, issue type and description', () => {
    service.report('BK0004', 'brakes', 'Rear brake feels weak').subscribe();
    const req = http.expectOne('http://localhost:5001/api/v1.0/maintenance/report');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ bike_id: 'BK0004', issue_type: 'brakes', description: 'Rear brake feels weak' });
  });
});
