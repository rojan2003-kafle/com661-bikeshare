import { TestBed } from '@angular/core/testing';

import { ReviewData } from './review-data';

describe('ReviewData', () => {
  let service: ReviewData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ReviewData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
