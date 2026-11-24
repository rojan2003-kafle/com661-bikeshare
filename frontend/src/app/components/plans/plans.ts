import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { PassData } from '../../services/pass-data';
import { Auth } from '../../services/auth';

@Component({
  imports: [RouterLink, DatePipe, DecimalPipe],
  selector: 'app-plans',
  styleUrl: './plans.css',
  templateUrl: './plans.html',
})
export class Plans {
  plans = signal<any[]>([]);
  activePass = signal<any>(null);
  pastPasses = signal<any[]>([]);
  hadMonthly = signal(false);                  // the monthly offer is for first-timers only
  choosingId = signal<string | null>(null);    // which plan is showing the card choice
  message = signal('');
  error = signal('');

  // the test payment methods the API accepts (the last two are always declined)
  cards = [
    { id: 'pm_card_visa', label: 'Test Visa (4242)' },
    { id: 'pm_card_mastercard', label: 'Test Mastercard (4444)' },
    { id: 'pm_card_amex', label: 'Test Amex (0005)' },
    { id: 'pm_card_chargedeclined', label: 'Test card – declined' },
    { id: 'pm_card_visa_chargedeclinedinsufficientfunds', label: 'Test card – insufficient funds' }
  ];

  constructor(private passData: PassData, public auth: Auth) { }

  ngOnInit() {
    this.passData.getPlans().subscribe(response => this.plans.set(response.plans));
    this.loadMine();
  }

  loadMine() {
    if (!this.auth.user()) {
      return;                                  // logged out: just show the plans
    }
    this.passData.getMine().subscribe(response => {
      this.activePass.set(response.active);
      this.pastPasses.set(response.history.filter((p: any) => p.status !== 'active'));
      this.hadMonthly.set(response.history.some((p: any) => p.plan === 'monthly'));
    });
  }

  isFirstMonthly() {
    return !this.hadMonthly();
  }

  choose(planId: string) {
    this.message.set('');
    this.error.set('');
    this.choosingId.set(planId);
  }

  buy(plan: any, paymentMethod: string) {
    this.message.set('');
    this.error.set('');
    this.passData.buy(plan.id, paymentMethod).subscribe({
      next: response => {
        this.message.set(response.message);      // e.g. "Weekly pass bought for £10.00"
        this.choosingId.set(null);
        this.loadMine();
      },
      error: err => this.error.set(err.error?.error || 'Payment failed')
    });
  }
}