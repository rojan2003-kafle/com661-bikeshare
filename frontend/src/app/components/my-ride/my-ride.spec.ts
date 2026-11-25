import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { MyRide } from './my-ride';

describe('MyRide', () => {
  let component: MyRide;
  let fixture: ComponentFixture<MyRide>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyRide],
      // fake HTTP back end and an empty router, so the component can be created on its own
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyRide);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
