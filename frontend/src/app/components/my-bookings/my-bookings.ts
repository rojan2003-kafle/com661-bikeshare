import { Component, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { BookingData } from '../../services/booking-data';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-my-bookings',
  styleUrl: './my-bookings.css',
  templateUrl: './my-bookings.html',
})
export class MyBookings {
  collected = output<string>();          // tells My ride a booking became a reservation
  upcoming = signal<any[]>([]);
  past = signal<any[]>([]);
  message = signal('');
  error = signal('');

  constructor(private bookingData: BookingData) { }

  ngOnInit() {
    this.load();
  }

  load() {
    this.bookingData.getMine().subscribe({
      next: response => {
        this.upcoming.set(response.upcoming);
        this.past.set(response.past);
      },
      error: () => this.error.set('Could not load your bookings')
    });
  }

  collect(booking: any) {
    this.clearMessages();
    this.bookingData.collect(booking.booking_id).subscribe({
      next: response => {
        this.message.set(response.message);
        this.collected.emit(booking.booking_id);
        this.load();
      },
      // e.g. too early, or no bikes left at the station
      error: err => this.error.set(err.error?.error || 'Could not collect the booking')
    });
  }

  cancel(booking: any) {
    if (!confirm(`Cancel your booking at ${booking.station_name}?`)) {
      return;
    }
    this.clearMessages();
    this.bookingData.cancel(booking.booking_id).subscribe({
      next: response => {
        this.message.set(response.message);
        this.load();
      },
      error: err => this.error.set(err.error?.error || 'Could not cancel the booking')
    });
  }

  // label colours for past bookings
  statusCss(status: string) {
    switch (status) {
      case 'collected': return 'text-bg-success';
      case 'missed': return 'text-bg-danger';
      default: return 'text-bg-secondary';      // cancelled
    }
  }

  private clearMessages() {
    this.message.set('');
    this.error.set('');
  }
}