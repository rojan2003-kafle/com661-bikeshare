import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { StationMap } from './station-map';

describe('StationMap', () => {
  let component: StationMap;
  let fixture: ComponentFixture<StationMap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StationMap],
      // fake HTTP back end and an empty router, so the component can be created on its own
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StationMap);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
