import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { authGuard } from './auth-guard';
import { Auth } from '../services/auth';

describe('authGuard', () => {
  let auth: Auth;
  let router: Router;

  // run the guard for a page, optionally limited to some roles
  const check = (url: string, roles?: string[]) => {
    const route = { data: roles ? { roles } : {} } as unknown as ActivatedRouteSnapshot;
    const state = { url } as RouterStateSnapshot;
    return TestBed.runInInjectionContext(() => authGuard(route, state));
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    auth = TestBed.inject(Auth);
    router = TestBed.inject(Router);
  });

  it('sends a visitor who is not logged in to the login page, remembering where they wanted to go', () => {
    const result = check('/my-ride', ['rider']) as UrlTree;
    expect(router.serializeUrl(result)).toBe('/login?returnUrl=%2Fmy-ride');
  });

  it('lets a logged-in user open a page that has no role limit', () => {
    auth.user.set({ name: 'Mechanic Demo', role: 'mechanic', token: 't' });
    expect(check('/profile')).toBe(true);
  });

  it('lets a rider open a rider page', () => {
    auth.user.set({ name: 'Rider Demo', role: 'rider', token: 't' });
    expect(check('/my-ride', ['rider'])).toBe(true);
  });

  it('sends a user with the wrong role to the home page', () => {
    auth.user.set({ name: 'Rider Demo', role: 'rider', token: 't' });
    const result = check('/dashboard', ['admin']) as UrlTree;
    expect(router.serializeUrl(result)).toBe('/');
  });

  it('allows any of the listed roles', () => {
    auth.user.set({ name: 'Admin Demo', role: 'admin', token: 't' });
    expect(check('/faults', ['mechanic', 'admin'])).toBe(true);
  });
});
