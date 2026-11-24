import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RentalData } from '../../services/rental-data';
import { StationData } from '../../services/station-data';
import { ReportProblem } from '../report-problem/report-problem';

@Component({
  imports: [DatePipe, DecimalPipe, RouterLink, ReportProblem],
  selector: 'app-ride-history',
  styleUrl: './ride-history.css',
  templateUrl: './ride-history.html',
})
export class RideHistory {
  rides = signal<any[]>([]);
  summary = signal<any>(null);
  page = signal(1);
  lastPage = signal(1);
  message = signal('');
  error = signal('');
  payingId = signal<string | null>(null);      // which ride is showing the card choice
  reportingId = signal<string | null>(null);   // which ride is showing the report form

  // the test payment methods the API accepts (the last two are always declined)
  cards = [
    { id: 'pm_card_visa', label: 'Test Visa (4242)' },
    { id: 'pm_card_mastercard', label: 'Test Mastercard (4444)' },
    { id: 'pm_card_amex', label: 'Test Amex (0005)' },
    { id: 'pm_card_chargedeclined', label: 'Test card – declined' },
    { id: 'pm_card_visa_chargedeclinedinsufficientfunds', label: 'Test card – insufficient funds' }
  ];

  constructor(private rentalData: RentalData,
              private stationData: StationData,
              private router: Router) { }

  ngOnInit() {
    this.loadPage();
  }

  loadPage() {
    this.rentalData.getHistory(this.page()).subscribe(response => {
      this.rides.set(response.data);
      this.summary.set(response.summary);
      this.lastPage.set(Math.max(1, response.total_pages));
    });
  }

  nextPage() {
    if (this.page() < this.lastPage()) {
      this.page.set(this.page() + 1);
      this.loadPage();
    }
  }

  previousPage() {
    if (this.page() > 1) {
      this.page.set(this.page() - 1);
      this.loadPage();
    }
  }

  // ---------- labels with traffic-light colours ----------
  paymentLabel(ride: any) {
    if (ride.status !== 'completed') return null;
    const status = ride.payment?.status;
    if (ride.payment?.method === 'pass') return { text: 'Covered by pass', css: 'text-bg-primary' };
    if (status === 'succeeded') return { text: 'Paid', css: 'text-bg-success' };
    if (status === 'refunded') return { text: 'Refunded', css: 'text-bg-secondary' };
    if (status === 'failed') return { text: 'Payment declined', css: 'text-bg-danger' };
    return { text: 'Unpaid', css: 'text-bg-warning' };
  }

  statusCss(status: string) {
    if (status === 'completed') return 'text-bg-success';
    if (status === 'cancelled') return 'text-bg-secondary';
    return 'text-bg-info';                       // reserved / active
  }

  canPay(ride: any) {
    const label = this.paymentLabel(ride);
    return label !== null && (label.text === 'Unpaid' || label.text === 'Payment declined');
  }

  // ---------- pay ----------
  pay(ride: any, paymentMethod: string) {
    this.message.set('');
    this.error.set('');
    this.rentalData.pay(ride.rental_id, paymentMethod).subscribe({
      next: response => {
        this.message.set(response.message);       // "Payment of £58.60 successful"
        this.payingId.set(null);
        this.loadPage();
      },
      error: err => {
        this.error.set(err.error?.error || 'Payment failed');   // e.g. "Payment declined: card_declined"
        this.loadPage();
      }
    });
  }

  // ---------- book again: reserve a bike at the same start station ----------
  bookAgain(ride: any) {
    this.message.set('');
    this.error.set('');
    this.stationData.getStation(ride.start_station_id).subscribe(station => {
      // skip electric bikes with a low battery - the API would refuse them
      const bike = station.available_bikes.find(
        (b: any) => b.type === 'standard' || b.battery_level >= 20);
      if (!bike) {
        this.error.set(`No bikes are available at ${station.name} right now`);
        return;
      }
      this.stationData.reserveBike(bike.bike_id).subscribe({
        next: () => this.router.navigate(['/my-ride']),
        error: err => this.error.set(err.error?.error || 'Could not book this bike')
      });
    });
  }

  // ---------- report a problem: '' = cancelled, otherwise the API's thank-you message ----------
  onReported(result: string) {
    this.reportingId.set(null);
    if (result) {
      this.error.set('');
      this.message.set(result);
    }
  }
}