import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { Stations } from './stations';

const API = 'http://localhost:5001/api/v1.0';
const PAGE = {
  total_pages: 3,
  data: [
    { station_id: 'ST001', name: "Queen's Walk, Waterloo", zone: 'central', bikes_available: 14, free_docks: 2, average_rating: 4.3, review_count: 4 },
    { station_id: 'ST002', name: 'Mill Row, Tower Hill', zone: 'inner', bikes_available: 2, free_docks: 0, average_rating: null, review_count: 0 },
  ]
};

describe('Stations', () => {
  let component: Stations;
  let fixture: ComponentFixture<Stations>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Stations],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(Stations);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();                                   // ngOnInit loads page 1
    http.expectOne(`${API}/stations?pn=1&ps=6`).flush(PAGE);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows one card per station', () => {
    expect(fixture.nativeElement.querySelectorAll('.station-card').length).toBe(2);
    expect(component.lastPage()).toBe(3);
  });

  it('colours the bike labels like traffic lights', () => {
    expect(component.availability({ bikes_available: 0 }).css).toBe('text-bg-danger');
    expect(component.availability({ bikes_available: 2 }).css).toBe('text-bg-warning');
    expect(component.availability({ bikes_available: 9 }).css).toBe('text-bg-success');
  });

  it('shows a red "Full" label when a station has no free docks', () => {
    expect(fixture.nativeElement.textContent).toContain('Full - no free docks');
  });

  it('turns an average rating into stars', () => {
    expect(component.starText(4.3)).toBe('★★★★☆');
    expect(component.starText(5)).toBe('★★★★★');
  });

  it('sends the search and zone to the API and goes back to page 1', () => {
    component.page.set(2);
    component.applyFilters('Waterloo', 'central');
    http.expectOne(`${API}/stations?pn=1&ps=6&search=Waterloo&zone=central`).flush(PAGE);
    expect(component.page()).toBe(1);
  });

  it('moves to the next page but not past the last one', () => {
    component.nextPage();
    http.expectOne(`${API}/stations?pn=2&ps=6`).flush(PAGE);
    component.nextPage();
    http.expectOne(`${API}/stations?pn=3&ps=6`).flush(PAGE);
    component.nextPage();                                      // already on the last page
    http.expectNone(`${API}/stations?pn=4&ps=6`);
    expect(component.page()).toBe(3);
  });
});
