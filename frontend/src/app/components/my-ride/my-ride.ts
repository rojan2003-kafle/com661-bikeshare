import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RentalData } from '../../services/rental-data';
import { ReviewData } from '../../services/review-data';
import { StationData } from '../../services/station-data';
import { MyBookings } from '../my-bookings/my-bookings';

@Component({
imports: [RouterLink, ReactiveFormsModule, MyBookings],
  selector: 'app-my-ride',
  styleUrl: './my-ride.css',
  templateUrl: './my-ride.html',
})
export class MyRide {
  rental = signal<any>(null);
  loading = signal(true);
  secondsLeft = signal(0);
  message = signal('');
  error = signal('');
  stations = signal<any[]>([]);          // for the return dropdown
  suggestions = signal<any[]>([]);       // nearby stations if the chosen one is full
  private timer: any;
  expiredBikeId = signal<string | null>(null);   // shows "Reserve again" when a reservation runs out

  // "How was your ride?" pop-up
  showRating = signal(false);
  ratedStation = signal<any>(null);
  ratingError = signal('');
  ratingForm = new FormGroup({
    stars: new FormControl(0, [Validators.required, Validators.min(1), Validators.max(5)]),
    comment: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(500)])
  });

  constructor(private rentalData: RentalData, private reviewData: ReviewData,
    private stationData: StationData) { }
  ngOnInit() {
    this.loadCurrent();
  }

  ngOnDestroy() {
    clearInterval(this.timer);       // stop the countdown when leaving the page
  }

  loadCurrent() {
    this.rentalData.getCurrent().subscribe({
      next: rental => {
        this.rental.set(rental);
        this.loading.set(false);
        if (rental.status === 'reserved') {
          this.startCountdown(rental.seconds_left);
        }
        if (rental.status === 'active' && this.stations().length === 0) {
          this.rentalData.getStationsForReturn()
            .subscribe(list => this.stations.set(list));
        }
      },
      error: () => {                 // 404 = no reservation or ride
        this.rental.set(null);
        this.loading.set(false);
      }
    });
  }

  startCountdown(seconds: number) {
    clearInterval(this.timer);
    this.secondsLeft.set(seconds);
    this.timer = setInterval(() => {
      if (this.secondsLeft() <= 1) {
        clearInterval(this.timer);
        this.secondsLeft.set(0);
        this.expiredBikeId.set(this.rental()?.bike_id);   // remember which bike it was
        this.loadCurrent();          // the API expires it, so this shows "no ride"
      } else {
        this.secondsLeft.set(this.secondsLeft() - 1);
      }
    }, 1000);
  }

  countdown() {
    const m = Math.floor(this.secondsLeft() / 60);
    const s = this.secondsLeft() % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  unlock() {
    this.runAction(this.rentalData.unlock(this.rental().rental_id));
  }

  cancel() {
    this.runAction(this.rentalData.cancel(this.rental().rental_id));
  }

  returnTo(stationId: string) {
    if (!stationId) {
      this.error.set('Please choose a station to return the bike to');
      return;
    }
    this.clearMessages();
    const startStationId = this.rental().start_station_id;
    this.rentalData.returnBike(this.rental().rental_id, stationId).subscribe({
      next: (response: any) => {
        this.message.set(response.message);   // e.g. "Ride complete - 12 min, 2.4 km, £1.60"
        this.openRating(startStationId);      // ask "How was your ride?"
        this.loadCurrent();
      },
      error: (err: any) => {
        this.error.set(err.error?.error || 'Something went wrong');
        // station full -> the API suggests the nearest stations with free docks
        this.suggestions.set(err.error?.suggested_stations || []);
      }
    });
  }

  private clearMessages() {
    this.message.set('');
    this.error.set('');
    this.suggestions.set([]);
  }

  private runAction(request: any) {
    this.clearMessages();
    clearInterval(this.timer);
    request.subscribe({
      next: (response: any) => {
        this.message.set(response.message);
        this.loadCurrent();
      },
      error: (err: any) => this.error.set(err.error?.error || 'Something went wrong')
    });
  }
  // the 10-minute reservation ran out - try to reserve the same bike again
  reserveAgain() {
    const bikeId = this.expiredBikeId();
    if (!bikeId) return;
    this.clearMessages();
    this.stationData.reserveBike(bikeId).subscribe({
      next: (response: any) => {
        this.expiredBikeId.set(null);
        this.message.set(response.message || `Bike ${bikeId} is reserved again`);
        this.loadCurrent();
      },
      error: (err: any) => this.error.set(err.error?.error || 'That bike is no longer free - choose another')
    });
  }

  // a booking was collected, so it is now a normal reservation
  onCollected(bookingId: string) {
    this.clearMessages();
    this.expiredBikeId.set(null);
    this.loadCurrent();
  }
  // ---------- "How was your ride?" ----------
  openRating(stationId: string) {
    const station = this.stations().find(s => s.station_id === stationId);
    this.ratedStation.set({ station_id: stationId, name: station ? station.name : stationId });
    this.ratingForm.reset({ stars: 0, comment: '' });
    this.ratingError.set('');
    this.showRating.set(true);
  }

  starText(n: number) {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  setStars(n: number) {
    this.ratingForm.controls.stars.setValue(n);
    this.ratingForm.controls.stars.markAsTouched();
  }

  submitRating() {
    this.ratingForm.markAllAsTouched();
    if (this.ratingForm.invalid) {
      return;                          // the form shows what is wrong
    }
    const stars = this.ratingForm.value.stars!;
    const comment = this.ratingForm.value.comment!;
    this.reviewData.addReview(this.ratedStation().station_id, stars, comment).subscribe({
      next: () => {
        this.showRating.set(false);
        this.message.set(this.message() + ' — thanks for your review!');
      },
      error: err => this.ratingError.set(err.error?.error || 'Could not save your review')
    });
  }

  skipRating() {
    this.showRating.set(false);
  }
}