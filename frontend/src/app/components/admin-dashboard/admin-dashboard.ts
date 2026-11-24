import { Component, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { AdminData } from '../../services/admin-data';
import { BarChart } from '../bar-chart/bar-chart';

@Component({
  imports: [DecimalPipe, BarChart],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.css',
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard {
  days = signal(90);
  revenue = signal<any>(null);
  analytics = signal<any>(null);
  rebalancing = signal<any>(null);
  error = signal('');

  periods = [
    { days: 7, label: '7 days' },
    { days: 30, label: '30 days' },
    { days: 90, label: '90 days' },
    { days: 365, label: '1 year' }
  ];

  constructor(private adminData: AdminData) { }

  ngOnInit() {
    this.load();
    this.adminData.getRebalancing().subscribe({
      next: response => this.rebalancing.set(response),
      error: err => this.error.set(err.error?.error || 'Could not load rebalancing')
    });
  }

  // revenue and analytics follow the period buttons; short periods are shown per day
  load() {
    this.error.set('');
    const groupBy = this.days() <= 30 ? 'day' : 'month';
    forkJoin({
      revenue: this.adminData.getRevenue(this.days(), groupBy),
      analytics: this.adminData.getAnalytics(this.days())
    }).subscribe({
      next: result => {
        this.revenue.set(result.revenue);
        this.analytics.set(result.analytics);
      },
      error: err => this.error.set(err.error?.error || 'Could not load the dashboard')
    });
  }

  setDays(days: number) {
    this.days.set(days);
    this.load();
  }

  // ---------- turn the API's lists into {label, value} rows for the bar chart ----------
  revenueTitle = computed(() => this.days() <= 30 ? 'Revenue per day' : 'Revenue per month');

  revenueRows = computed(() => {
    const r = this.revenue();
    if (!r) return [];
    if (r.by_day) {
      return r.by_day.map((x: any) => ({ label: x.day.slice(5), value: x.revenue }));   // "11-24"
    }
    return (r.by_month || []).map((x: any) => ({ label: x.month, value: x.revenue })); // "2026-10"
  });

  revenueLabelEvery = computed(() => this.revenueRows().length > 12 ? 5 : 1);

  bikeTypeRows = computed(() => (this.revenue()?.by_bike_type || [])
    .map((x: any) => ({ label: this.capitalise(x.bike_type), value: x.revenue })));

  zoneRows = computed(() => (this.revenue()?.by_zone || [])
    .map((x: any) => ({ label: this.capitalise(x.zone), value: x.revenue })));

  hourRows = computed(() => (this.analytics()?.rides_by_hour || [])
    .map((x: any) => ({ label: x.hour.slice(0, 2), value: x.rides })));                // "07"

  weekdayRows = computed(() => (this.analytics()?.rides_by_weekday || [])
    .map((x: any) => ({ label: x.day.slice(0, 3), value: x.rides })));                 // "Mon"

  private capitalise(text: string) {
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'Unknown';
  }
}