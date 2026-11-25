import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Plans } from './plans';

describe('Plans', () => {
  let component: Plans;
  let fixture: ComponentFixture<Plans>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Plans],
      // fake HTTP back end and an empty router, so the component can be created on its own
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Plans);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
