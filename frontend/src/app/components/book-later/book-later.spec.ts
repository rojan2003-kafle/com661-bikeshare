import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookLater } from './book-later';

describe('BookLater', () => {
  let component: BookLater;
  let fixture: ComponentFixture<BookLater>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookLater]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BookLater);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
