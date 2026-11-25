import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarChart } from './bar-chart';

describe('BarChart', () => {
  let component: BarChart;
  let fixture: ComponentFixture<BarChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [BarChart] }).compileComponents();
    fixture = TestBed.createComponent(BarChart);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Rides by zone');
    fixture.componentRef.setInput('rows', [
      { label: 'central', value: 200 }, { label: 'inner', value: 100 }, { label: 'outer', value: 0 }
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('scales each bar against the largest value', () => {
    expect(component.max()).toBe(200);
    expect(component.height(200)).toBe(100);
    expect(component.height(100)).toBe(50);
    expect(component.height(0)).toBe(1);           // an empty bar is still visible as a thin line
  });

  it('formats money in pounds with commas', () => {
    fixture.componentRef.setInput('money', true);
    expect(component.format(1378.09)).toBe('£1,378.09');
  });

  it('formats plain numbers with commas', () => {
    expect(component.format(12500)).toBe('12,500');
  });
});
