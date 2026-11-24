import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Auth } from '../../services/auth';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  error = signal('');
  sending = signal(false);

  // the same rules the API checks in utils.py, so mistakes are caught before sending
  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]),
    email: new FormControl('', [Validators.required, Validators.maxLength(120),
                                Validators.pattern(/^[^@\s]+@[^@\s]+\.[a-zA-Z]{2,}$/)]),
    password: new FormControl('', [Validators.required, Validators.minLength(8), Validators.maxLength(64),
                                   Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]),
    confirm: new FormControl('', [Validators.required])
  });

  constructor(private auth: Auth, private router: Router) { }

  // true when a field has been touched and is wrong (used to show the red message)
  show(field: string) {
    const control = this.form.get(field)!;
    return control.touched && control.invalid;
  }

  passwordsMatch() {
    return this.form.value.password === this.form.value.confirm;
  }

  register() {
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.passwordsMatch()) {
      return;                                      // the form shows what is wrong
    }
    this.error.set('');
    this.sending.set(true);
    const name = this.form.value.name!;
    const email = this.form.value.email!;
    const password = this.form.value.password!;

    this.auth.register(name, email, password).subscribe({
      // account created: log straight in, then go to the stations
      next: () => this.auth.login(email, password).subscribe({
        next: () => this.router.navigate(['/stations']),
        error: () => this.router.navigate(['/login'])
      }),
      error: err => {
        this.sending.set(false);
        this.error.set(err.error?.error || 'Could not create your account');   // e.g. email already used
      }
    });
  }
}