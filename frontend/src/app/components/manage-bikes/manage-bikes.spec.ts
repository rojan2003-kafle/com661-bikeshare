import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageBikes } from './manage-bikes';

describe('ManageBikes', () => {
  let component: ManageBikes;
  let fixture: ComponentFixture<ManageBikes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageBikes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageBikes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
