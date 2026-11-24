import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  imports: [RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  error = signal('');
  info = signal('');

  constructor(private auth: Auth, private router: Router, private route: ActivatedRoute) { }

  ngOnInit() {
    // the interceptor sends us here with ?reason=expired when the token runs out
    if (this.route.snapshot.queryParamMap.get('reason') === 'expired') {
      this.info.set('Your session has expired, please log in again.');
    }
  }

  login(email: string, password: string) {
    this.error.set('');
    this.auth.login(email, password).subscribe({
      // go back to the page the user wanted (set by the guard), or to the stations
      next: () => this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/stations'),
      error: err => this.error.set(err.error?.error || 'Login failed - is the API running?')
    });
  }
}