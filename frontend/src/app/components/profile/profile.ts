import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Auth } from '../../services/auth';
import { RentalData } from '../../services/rental-data';
import { PassData } from '../../services/pass-data';

@Component({
  imports: [RouterLink, DatePipe, DecimalPipe],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  profile = signal<any>(null);
  summary = signal<any>(null);
  activePass = signal<any>(null);

  constructor(public auth: Auth, private rentalData: RentalData, private passData: PassData) { }

  ngOnInit() {
    // GET /auth/me - the logged-in user's details (the API never sends the password hash)
    this.auth.getProfile().subscribe(profile => {
      this.profile.set(profile);
      if (profile.role === 'rider') {
        this.rentalData.getHistory(1).subscribe(response => this.summary.set(response.summary));
        this.passData.getMine().subscribe(response => this.activePass.set(response.active));
      }
    });
  }
}