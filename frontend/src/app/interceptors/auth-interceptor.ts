import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Auth } from '../services/auth';

const API_URL = 'http://localhost:5001/api/v1.0';

// adds the login token to requests to OUR API only - never to outside services
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(Auth).user()?.token;
  if (token && req.url.startsWith(API_URL)) {
    req = req.clone({ setHeaders: { 'x-access-token': token } });
  }
  return next(req);
};