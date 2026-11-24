import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AdminData } from '../../services/admin-data';
import { ReviewData } from '../../services/review-data';
import { BarChart } from '../bar-chart/bar-chart';

@Component({
  imports: [RouterLink, DatePipe, BarChart],
  selector: 'app-admin-reviews',
  styleUrl: './admin-reviews.css',
  templateUrl: './admin-reviews.html',
})
export class AdminReviews {
  reviews = signal<any[]>([]);
  summary = signal<any>(null);
  page = signal(1);
  lastPage = signal(1);
  total = signal(0);
  maxStars = signal('');
  searchText = signal('');
  message = signal('');
  error = signal('');

  constructor(private adminData: AdminData, private reviewData: ReviewData) { }

  ngOnInit() {
    this.loadPage();
  }

  loadPage() {
    this.adminData.getAllReviews(this.page(), this.maxStars(), this.searchText()).subscribe({
      next: response => {
        this.reviews.set(response.data);
        this.total.set(response.total);
        this.lastPage.set(Math.max(1, response.total_pages));
        // keep the summary for ALL reviews, not just the filtered ones
        if (!this.maxStars() && !this.searchText()) {
          this.summary.set(response.summary);
        }
      },
      error: err => this.error.set(err.error?.error || 'Could not load the reviews')
    });
  }

  setMaxStars(value: string) {
    this.maxStars.set(value);
    this.page.set(1);
    this.loadPage();
  }

  search(text: string) {
    this.searchText.set(text.trim());
    this.page.set(1);
    this.loadPage();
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

  // admins can delete any review (the API checks the role)
  remove(review: any) {
    if (!confirm(`Delete ${review.name}'s review of ${review.station_name}?`)) {
      return;
    }
    this.message.set('');
    this.error.set('');
    this.reviewData.deleteReview(review.station_id, review.review_id).subscribe({
      next: () => {
        this.message.set('Review deleted');
        this.summary.set(null);          // refresh the summary too
        this.maxStars() || this.searchText() ? this.refreshSummary() : null;
        this.loadPage();
      },
      error: err => this.error.set(err.error?.error || 'Could not delete the review')
    });
  }

  private refreshSummary() {
    this.adminData.getAllReviews(1).subscribe(response => this.summary.set(response.summary));
  }

  // 5 → 1 stars, including ratings nobody has given yet
  starRows = computed(() => {
    const counts = this.summary()?.by_stars || [];
    return [5, 4, 3, 2, 1].map(n => ({
      label: n + '★',
      value: counts.find((x: any) => x.stars === n)?.count || 0
    }));
  });

  starText(n: number) {
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  // traffic-light labels: 4-5 good, 3 okay, 1-2 needs attention
  starsCss(stars: number) {
    if (stars >= 4) return 'text-bg-success';
    if (stars >= 3) return 'text-bg-warning';
    return 'text-bg-danger';
  }
}