import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { ReportProblem } from './report-problem';

describe('ReportProblem', () => {
  let component: ReportProblem;
  let fixture: ComponentFixture<ReportProblem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportProblem],
      // fake HTTP back end and an empty router, so the component can be created on its own
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportProblem);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('bikeId', 'BK0001');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
