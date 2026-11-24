import { Component, computed, input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-bar-chart',
  styleUrl: './bar-chart.css',
  templateUrl: './bar-chart.html',
})
export class BarChart {
  // used like: <app-bar-chart title="Rides by hour" [rows]="hours" [labelEvery]="3" />
  title = input<string>('');
  rows = input<{ label: string; value: number }[]>([]);
  money = input<boolean>(false);       // show values as £0.00
  labelEvery = input<number>(1);       // show every nth label under the bars (avoids crowding)

  max = computed(() => Math.max(1, ...this.rows().map(r => r.value)));

  // bar height as a % of the plot - every bar starts at zero, so lengths compare fairly
  height(value: number) {
    return Math.max(1, Math.round(value / this.max() * 100));
  }

  format(value: number) {
    return this.money()
      ? value.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })   // £1,378.09
      : value.toLocaleString('en-GB');
  }
  }
