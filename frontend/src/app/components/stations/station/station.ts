import { BookLater } from '../../book-later/book-later';
import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { StationData } from '../../../services/station-data';
import { ReviewData } from '../../../services/review-data';
import { RentalData } from '../../../services/rental-data';
import { Auth } from '../../../services/auth';
import { ReportProblem } from '../../report-problem/report-problem';

@Component({
  imports: [RouterLink, ReactiveFormsModule, DatePipe, ReportProblem, BookLater],
  selector: 'app-station',
  styleUrl: './station.css',
  templateUrl: './station.html',
})
export class Station {
  station = signal<any>(null);
  reviews = signal<any[]>([]);
  averageRating = signal<number | null>(null);
  message = signal('');
  error = signal('');
  reviewError = signal('');
  reportingId = signal<string | null>(null);     // which bike is showing the report form
  stationId = '';

  // the review form, with the same rules the API checks (stars 1-5, comment 3-500 characters)
  reviewForm = new FormGroup({
    stars: new FormControl(0, [Validators.required, Validators.min(1), Validators.max(5)]),
    comment: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(500)])
  });

  constructor(private stationData: StationData,
              private reviewData: ReviewData,
              private rentalData: RentalData,
              private route: ActivatedRoute,
              private router: Router,
              public auth: Auth) { }

  ngOnInit() {
    this.stationId = this.route.snapshot.paramMap.get('id') || '';
    this.loadStation();
    this.loadReviews();
  }

  loadStation() {
    this.stationData.getStation(this.stationId)
      .subscribe(response => this.station.set(response));
  }

  loadReviews() {
    this.reviewData.getReviews(this.stationId).subscribe(response => {
      this.reviews.set(response.reviews);
      this.averageRating.set(response.average_rating);
    });
  }

  private clearMessages() {
    this.message.set('');
    this.error.set('');
  }

  reserve(bikeId: string) {
    this.clearMessages();
    this.stationData.reserveBike(bikeId).subscribe({
      next: response => {
        this.message.set(response.message);
        this.loadStation();          // refresh so the bike disappears from the list
      },
      error: err => this.error.set(err.error?.error || 'Could not reserve this bike')
    });
  }

  // walk-up hire: unlock straight away and go to My ride
  rideNow(bikeId: string) {
    this.clearMessages();
    this.rentalData.rideNow(bikeId).subscribe({
      next: () => this.router.navigate(['/my-ride']),
      error: err => this.error.set(err.error?.error || 'Could not unlock this bike')
    });
  }

  // the report form finished: '' means cancelled, otherwise the API's thank-you message
  onReported(result: string) {
    this.reportingId.set(null);
    if (result) {
      this.clearMessages();
      this.message.set(result);
      this.loadStation();            // the bike is now under repair, so it leaves the list
    }
  }

  // ---------- reviews ----------
  // 4.3 -> ★★★★☆
  starText(rating: number) {
    const n = Math.round(rating);
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  // battery label: red under 20%, amber under 50%, otherwise green
  batteryCss(level: number) {
    if (level < 20) return 'text-bg-danger';
    if (level < 50) return 'text-bg-warning';
    return 'text-bg-success';
  }

  setStars(n: number) {
    this.reviewForm.controls.stars.setValue(n);
    this.reviewForm.controls.stars.markAsTouched();
  }

  myReview() {
    return this.reviews().find(r => r.user_id === this.auth.user()?.user_id);
  }

  canDelete(review: any) {
    const user = this.auth.user();
    return user && (user.user_id === review.user_id || user.role === 'admin');
  }

  submitReview() {
    this.reviewForm.markAllAsTouched();
    if (this.reviewForm.invalid) {
      return;
    }
    this.reviewError.set('');
    const stars = this.reviewForm.value.stars!;
    const comment = this.reviewForm.value.comment!;
    this.reviewData.addReview(this.stationId, stars, comment).subscribe({
      next: () => {
        this.reviewForm.reset({ stars: 0, comment: '' });
        this.loadReviews();
      },
      error: err => this.reviewError.set(err.error?.error || 'Could not add your review')
    });
  }

  deleteReview(reviewId: string) {
    if (!confirm('Delete this review?')) {
      return;
    }
    this.reviewData.deleteReview(this.stationId, reviewId).subscribe({
      next: () => this.loadReviews(),
      error: err => this.reviewError.set(err.error?.error || 'Could not delete the review')
    });
  }
}