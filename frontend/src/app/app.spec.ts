import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';
import { Auth } from './services/auth';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  const navText = () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('nav')!.textContent!;
  };

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows Log in and Sign up to visitors', () => {
    const text = navText();
    expect(text).toContain('Log in');
    expect(text).toContain('Sign up');
    expect(text).not.toContain('My ride');
  });

  it('shows rider links to a rider', () => {
    TestBed.inject(Auth).user.set({ name: 'Rider Demo', role: 'rider', token: 't' });
    const text = navText();
    expect(text).toContain('My ride');
    expect(text).toContain('History');
    expect(text).toContain('Hi, Rider Demo');
    expect(text).not.toContain('Dashboard');
  });

  it('shows the admin pages to an admin', () => {
    TestBed.inject(Auth).user.set({ name: 'Admin Demo', role: 'admin', token: 't' });
    const text = navText();
    expect(text).toContain('Dashboard');
    expect(text).toContain('Faults');
    expect(text).toContain('Manage');
    expect(text).not.toContain('My ride');
  });

  it('shows Faults but not the dashboard to a mechanic', () => {
    TestBed.inject(Auth).user.set({ name: 'Mechanic Demo', role: 'mechanic', token: 't' });
    const text = navText();
    expect(text).toContain('Faults');
    expect(text).not.toContain('Dashboard');
  });
});
