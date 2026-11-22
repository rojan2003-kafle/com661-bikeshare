import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '../services/auth';

// adds the login token to every request while a user is logged in
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Auth).user()?.token;
  if (token) {
    req = req.clone({ setHeaders: { 'x-access-token': token } });
  }
  return next(req);
};