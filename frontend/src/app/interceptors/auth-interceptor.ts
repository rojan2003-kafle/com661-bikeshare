import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth';

const API_URL = 'http://localhost:5001/api/v1.0';

// 1. adds the login token to requests to OUR API only - never to outside services
// 2. if our API says 401 while we are logged in, the token has expired: log out
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.user()?.token;
  const toOurApi = req.url.startsWith(API_URL);

  if (token && toOurApi) {
    req = req.clone({ setHeaders: { 'x-access-token': token } });
  }

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && toOurApi && token && !req.url.endsWith('/auth/logout')) {
        auth.clearSession();
        router.navigate(['/login'], { queryParams: { reason: 'expired' } });
      }
      return throwError(() => err);
    })
  );
};