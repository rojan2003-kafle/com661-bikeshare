import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  error = signal('');

  constructor(private auth: Auth, private router: Router) { }

  login(email: string, password: string) {
    this.error.set('');
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/stations']),
      error: err => this.error.set(err.error?.error || 'Login failed - is the API running?')
    });
  }
}