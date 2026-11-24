import { TestBed } from '@angular/core/testing';

import { PassData } from './pass-data';

describe('PassData', () => {
  let service: PassData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PassData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
