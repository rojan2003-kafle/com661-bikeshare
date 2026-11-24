import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { RentalData } from '../../services/rental-data';
import { StationData } from '../../services/station-data';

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
  error = signal('');

  constructor(private route: ActivatedRoute,
              private rentalData: RentalData,
              private stationData: StationData) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id') || '';
    // load the ride and its payment at the same time
    forkJoin({ rental: this.rentalData.getRental(id), payment: this.rentalData.getPayment(id) })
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
        error: err => this.error.set(err.error?.error || 'Could not load this receipt')
      });
  }

  print() {
    window.print();        // the browser's print window also offers "Save as PDF"
  }
}