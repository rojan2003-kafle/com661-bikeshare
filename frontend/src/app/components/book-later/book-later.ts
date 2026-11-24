import { Component, input, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { BookingData } from '../../services/booking-data';

const MIN_NOTICE_MS = 15 * 60 * 1000;            // same rules as the API
const MAX_AHEAD_MS = 7 * 24 * 60 * 60 * 1000;

// our own validator: the chosen time must be 15 min to 7 days from now - never in the past
function bookingTimeValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;               // "required" handles the empty case
  const chosen = new Date(control.value).getTime();
  const now = Date.now();
  if (isNaN(chosen)) return { past: true };
  if (chosen < now) return { past: true };
  if (chosen < now + MIN_NOTICE_MS) return { tooSoon: true };
  if (chosen > now + MAX_AHEAD_MS) return { tooFar: true };
  return null;
}

// "2026-11-25T08:30" in the browser's local time, for the <input type="datetime-local"> limits
function toLocalInput(ms: number) {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-book-later',
  styleUrl: './book-later.css',
  templateUrl: './book-later.html',
})
export class BookLater {
  stationId = input.required<string>();
  message = signal('');
  error = signal('');

  form = new FormGroup({
    start_at: new FormControl('', [Validators.required, bookingTimeValidator]),
    bike_type: new FormControl('any')
  });

  constructor(private bookingData: BookingData) { }

  // the date picker greys out anything before 15 min from now, or after 7 days
  minLocal() { return toLocalInput(Date.now() + MIN_NOTICE_MS); }
  maxLocal() { return toLocalInput(Date.now() + MAX_AHEAD_MS); }

  showError() {
    const c = this.form.controls.start_at;
    return c.touched && c.invalid;
  }

  book() {
    this.form.controls.start_at.updateValueAndValidity();   // re-check against the current time
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.message.set('');
    this.error.set('');
    // local time from the picker -> UTC ISO string for the API
    const startAt = new Date(this.form.value.start_at!).toISOString();
    this.bookingData.create(this.stationId(), startAt, this.form.value.bike_type!).subscribe({
      next: () => {
        const when = new Date(startAt).toLocaleString('en-GB', { weekday: 'short', day: 'numeric',
                                                               month: 'short', hour: '2-digit', minute: '2-digit' });
        this.message.set(`Booked for ${when}. Collect it on My ride from 15 minutes before.`);
        this.form.reset({ start_at: '', bike_type: 'any' });
      },
      // the API double-checks: past dates, too soon, too far, 3 bookings max, clashes
      error: err => this.error.set(err.error?.error || 'Could not make the booking')
    });
  }
}