import { TestBed } from '@angular/core/testing';

import { MaintenanceData } from './maintenance-data';

describe('MaintenanceData', () => {
  let service: MaintenanceData;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MaintenanceData);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
