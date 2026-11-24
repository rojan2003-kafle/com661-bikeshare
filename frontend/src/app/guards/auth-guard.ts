import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

// on a route:  canActivate: [authGuard]                                -> must be logged in
//              canActivate: [authGuard], data: { roles: ['admin'] }    -> must also have that role
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const user = auth.user();

  if (!user) {
    // not logged in: go to Log in, then come back to this page afterwards
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  const roles: string[] | undefined = route.data['roles'];
  if (roles && !roles.includes(user.role)) {
    return router.createUrlTree(['/']);       // wrong role: back to the home page
  }
  return true;
};