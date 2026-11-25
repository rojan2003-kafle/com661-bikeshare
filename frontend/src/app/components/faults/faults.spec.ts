import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Faults } from './faults';

describe('Faults', () => {
  let component: Faults;
  let fixture: ComponentFixture<Faults>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Faults],
      // fake HTTP back end and an empty router, so the component can be created on its own
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Faults);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
