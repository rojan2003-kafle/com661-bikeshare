import { TestBed } from '@angular/core/testing';

import { FaultData } from './fault-data';

describe('FaultData', () => {
  let service: FaultData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FaultData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
