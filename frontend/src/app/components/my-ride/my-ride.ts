import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RentalData } from '../../services/rental-data';

@Component({
  imports: [RouterLink],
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

  constructor(private rentalData: RentalData) { }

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
    this.runAction(this.rentalData.returnBike(this.rental().rental_id, stationId));
  }

  private runAction(request: any) {
    this.message.set('');
    this.error.set('');
    this.suggestions.set([]);
    clearInterval(this.timer);
    request.subscribe({
      next: (response: any) => {
        this.message.set(response.message);   // e.g. "Ride complete - 12 min, 2.4 km, £1.60"
        this.loadCurrent();
      },
      error: (err: any) => {
        this.error.set(err.error?.error || 'Something went wrong');
        // station full -> the API suggests the nearest stations with free docks
        this.suggestions.set(err.error?.suggested_stations || []);
      }
    });
  }
}