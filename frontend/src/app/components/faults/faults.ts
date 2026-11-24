import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MaintenanceData } from '../../services/maintenance-data';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-faults',
  styleUrl: './faults.css',
  templateUrl: './faults.html',
})
export class Faults {
  view = signal<'open' | 'resolved'>('open');   // which tab is showing
  faults = signal<any[]>([]);
  repeatFaults = signal<any[]>([]);
  page = signal(1);
  lastPage = signal(1);
  total = signal(0);
  issueType = signal('');
  status = signal('');
  mineOnly = signal(false);
  error = signal('');

  issueTypes = ['brakes', 'tyre', 'chain', 'battery', 'other'];

  constructor(private maintenanceData: MaintenanceData) { }

  ngOnInit() {
    this.loadPage();
    this.maintenanceData.getRepeatFaults().subscribe(response => this.repeatFaults.set(response.bikes));
  }

  loadPage() {
    const request = this.view() === 'open'
      ? this.maintenanceData.getOpenFaults(this.page(), this.issueType(), this.status())
      : this.maintenanceData.getResolvedFaults(this.page(), this.issueType(), this.mineOnly());
    request.subscribe({
      next: response => {
        this.faults.set(response.data);
        this.total.set(response.total);
        this.lastPage.set(Math.max(1, response.total_pages));
      },
      error: err => this.error.set(err.error?.error || 'Could not load the faults')
    });
  }

  switchView(view: 'open' | 'resolved') {
    this.view.set(view);
    this.status.set('');
    this.mineOnly.set(false);
    this.page.set(1);
    this.loadPage();
  }

  setIssue(issueType: string) {
    this.issueType.set(issueType);
    this.page.set(1);
    this.loadPage();
  }

  setStatus(status: string) {
    this.status.set(status);
    this.page.set(1);
    this.loadPage();
  }

  setMine(mine: boolean) {
    this.mineOnly.set(mine);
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

  // colour by urgency: brakes are a safety risk (red), battery/tyre slow a ride (amber)
  issueCss(issue: string) {
    if (issue === 'brakes') return 'text-bg-danger';
    if (issue === 'battery' || issue === 'tyre') return 'text-bg-warning';
    return 'text-bg-secondary';
  }

  statusText(status: string) {
    if (status === 'in_progress') return 'In progress';
    return status === 'resolved' ? 'Resolved' : 'Open';
  }

  statusCss(status: string) {
    if (status === 'resolved') return 'text-bg-success';
    return status === 'in_progress' ? 'text-bg-warning' : 'text-bg-danger';
  }
}