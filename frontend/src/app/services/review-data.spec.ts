import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { ReviewData } from './review-data';

const API = 'http://localhost:5001/api/v1.0';

describe('ReviewData', () => {
  let service: ReviewData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ReviewData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets the reviews for a station', () => {
    service.getReviews('ST001').subscribe();
    expect(http.expectOne(`${API}/stations/ST001/reviews`).request.method).toBe('GET');
  });

  it('adds a review as a sub-document of the station', () => {
    service.addReview('ST001', 5, 'Great station').subscribe();
    const req = http.expectOne(`${API}/stations/ST001/reviews`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ stars: 5, comment: 'Great station' });
  });

  it('deletes a review with DELETE', () => {
    service.deleteReview('ST001', '6b061abe084a6555845dda4d').subscribe();
    expect(http.expectOne(`${API}/stations/ST001/reviews/6b061abe084a6555845dda4d`).request.method).toBe('DELETE');
  });
});
