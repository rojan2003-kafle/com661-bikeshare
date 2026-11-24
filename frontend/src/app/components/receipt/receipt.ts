import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RentalData } from '../../services/rental-data';
import { StationData } from '../../services/station-data';
import { AdminData } from '../../services/admin-data';
import { Auth } from '../../services/auth';

@Component({
  imports: [RouterLink, DatePipe, DecimalPipe, TitleCasePipe],
  selector: 'app-receipt',
  styleUrl: './receipt.css',
  templateUrl: './receipt.html',
})
export class Receipt {
  rental = signal<any>(null);
  payment = signal<any>(null);
  fromName = signal('');
  toName = signal('');
  message = signal('');
  error = signal('');
  rentalId = '';

  constructor(private route: ActivatedRoute,
              private rentalData: RentalData,
              private stationData: StationData,
              private adminData: AdminData,
              public auth: Auth) { }

  ngOnInit() {
    this.rentalId = this.route.snapshot.paramMap.get('id') || '';
    this.load();
  }

  load() {
    // load the ride and its payment at the same time
    forkJoin({ rental: this.rentalData.getRental(this.rentalId), payment: this.rentalData.getPayment(this.rentalId) })
      .subscribe({
        next: result => {
          this.rental.set(result.rental);
          this.payment.set(result.payment);
          this.stationData.getStation(result.rental.start_station_id)
            .subscribe(s => this.fromName.set(s.name));
          if (result.rental.end_station_id) {
            this.stationData.getStation(result.rental.end_station_id)
              .subscribe(s => this.toName.set(s.name));
          }
        },
        error: err => this.error.set(err.error?.error || 'Could not load this ride')   // e.g. not found
      });
  }

  // admins only - POST /payments/<id>/refund
  refund() {
    if (!confirm(`Refund £${this.payment().total_cost.toFixed(2)} for ${this.rentalId}?`)) {
      return;
    }
    this.message.set('');
    this.error.set('');
    this.adminData.refund(this.rentalId).subscribe({
      next: response => {
        this.message.set(response.message);         // "Payment refunded"
        this.load();
      },
      error: err => this.error.set(err.error?.error || 'Could not refund this payment')
    });
  }

  print() {
    window.print();        // the browser's print window also offers "Save as PDF"
  }
}