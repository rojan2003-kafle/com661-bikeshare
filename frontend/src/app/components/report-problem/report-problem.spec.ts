import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportProblem } from './report-problem';

describe('ReportProblem', () => {
  let component: ReportProblem;
  let fixture: ComponentFixture<ReportProblem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportProblem]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportProblem);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
