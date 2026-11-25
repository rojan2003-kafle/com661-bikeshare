import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';

import { BookLater } from './book-later';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

// a value in the same "YYYY-MM-DDTHH:mm" local-time format as <input type="datetime-local">
function localInput(msFromNow: number) {
  const ms = Date.now() + msFromNow;
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * MINUTE);
  return d.toISOString().slice(0, 16);
}

describe('BookLater', () => {
  let component: BookLater;
  let fixture: ComponentFixture<BookLater>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookLater],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(BookLater);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('stationId', 'ST001');
    fixture.detectChanges();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const startAt = () => component.form.controls.start_at;

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('requires a date and time', () => {
    startAt().setValue('');
    expect(startAt().errors?.['required']).toBe(true);
  });

  it('rejects a time in the past (yesterday)', () => {
    startAt().setValue(localInput(-DAY));
    expect(startAt().errors?.['past']).toBe(true);
  });

  it('rejects a time less than 15 minutes ahead', () => {
    startAt().setValue(localInput(5 * MINUTE));
    expect(startAt().errors?.['tooSoon']).toBe(true);
  });

  it('rejects a time more than 7 days ahead', () => {
    startAt().setValue(localInput(8 * DAY));
    expect(startAt().errors?.['tooFar']).toBe(true);
  });

  it('accepts a time tomorrow', () => {
    startAt().setValue(localInput(DAY));
    expect(startAt().valid).toBe(true);
  });

  it('does not send anything when the time is invalid', () => {
    startAt().setValue(localInput(-DAY));
    component.book();
    http.expectNone('http://localhost:5001/api/v1.0/bookings');
  });

  it('sends a valid booking to the API in UTC and shows a confirmation', () => {
    const value = localInput(DAY);
    component.form.setValue({ start_at: value, bike_type: 'electric' });
    component.book();

    const req = http.expectOne('http://localhost:5001/api/v1.0/bookings');
    expect(req.request.body).toEqual({ station_id: 'ST001', start_at: new Date(value).toISOString(), bike_type: 'electric' });
    req.flush({ message: 'Booked' });

    expect(component.message()).toContain('Booked for');
    expect(component.form.value.start_at).toBe('');     // the form is cleared
  });

  it('shows the API error message when the API refuses', () => {
    component.form.setValue({ start_at: localInput(DAY), bike_type: 'any' });
    component.book();
    http.expectOne('http://localhost:5001/api/v1.0/bookings')
        .flush({ error: 'You already have 3 upcoming bookings' }, { status: 409, statusText: 'Conflict' });
    expect(component.error()).toBe('You already have 3 upcoming bookings');
  });
});
