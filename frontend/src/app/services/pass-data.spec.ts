import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { PassData } from './pass-data';

const API = 'http://localhost:5001/api/v1.0';

describe('PassData', () => {
  let service: PassData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(PassData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('loads the plans and my passes', () => {
    service.getPlans().subscribe();
    http.expectOne(`${API}/passes/plans`);
    service.getMine().subscribe();
    http.expectOne(`${API}/passes/mine`);
  });

  it('buys a plan with a test card', () => {
    service.buy('weekly', 'pm_card_visa').subscribe();
    const req = http.expectOne(`${API}/passes/buy`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ plan: 'weekly', payment_method: 'pm_card_visa' });
  });
});
