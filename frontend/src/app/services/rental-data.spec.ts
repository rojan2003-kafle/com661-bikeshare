import { TestBed } from '@angular/core/testing';

import { RentalData } from './rental-data';

describe('RentalData', () => {
  let service: RentalData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RentalData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
