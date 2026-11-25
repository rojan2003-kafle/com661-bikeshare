import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { MaintenanceData } from './maintenance-data';

const API = 'http://localhost:5001/api/v1.0';

describe('MaintenanceData', () => {
  let service: MaintenanceData;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MaintenanceData);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('only adds the filters that are set to the open faults query', () => {
    service.getOpenFaults(1).subscribe();
    http.expectOne(`${API}/maintenance/open?pn=1&ps=8`);
    service.getOpenFaults(2, 'brakes', 'in_progress').subscribe();
    http.expectOne(`${API}/maintenance/open?pn=2&ps=8&issue_type=brakes&status=in_progress`);
  });

  it('asks for only my repairs in the resolved list', () => {
    service.getResolvedFaults(1, '', true).subscribe();
    http.expectOne(`${API}/maintenance/resolved?pn=1&ps=8&mine=true`);
  });

  it('assigns and resolves a fault with PATCH', () => {
    service.assignToMe('MR0224').subscribe();
    expect(http.expectOne(`${API}/maintenance/MR0224/assign`).request.method).toBe('PATCH');
    service.resolve('MR0224').subscribe();
    expect(http.expectOne(`${API}/maintenance/MR0224/resolve`).request.method).toBe('PATCH');
  });

  it('adds, edits and deletes notes with POST, PUT and DELETE', () => {
    service.addNote('MR0224', 'Brake pads worn').subscribe();
    const add = http.expectOne(`${API}/maintenance/MR0224/notes`);
    expect(add.request.method).toBe('POST');
    expect(add.request.body).toEqual({ note: 'Brake pads worn' });

    service.editNote('MR0224', 'n1', 'Brake pads replaced').subscribe();
    const edit = http.expectOne(`${API}/maintenance/MR0224/notes/n1`);
    expect(edit.request.method).toBe('PUT');
    expect(edit.request.body).toEqual({ note: 'Brake pads replaced' });

    service.deleteNote('MR0224', 'n1').subscribe();
    expect(http.expectOne(`${API}/maintenance/MR0224/notes/n1`).request.method).toBe('DELETE');
  });
});
