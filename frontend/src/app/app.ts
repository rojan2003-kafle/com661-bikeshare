import { Component, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from './services/auth';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    '(document:click)': 'manageOpen.set(false)'      // clicking anywhere else closes the Manage menu
  }
})
export class App {
  menuOpen = signal(false);       // the ☰ menu on small screens
  manageOpen = signal(false);     // the admin "Manage" dropdown

  constructor(public auth: Auth, private router: Router) { }

  closeMenus() {
    this.menuOpen.set(false);
    this.manageOpen.set(false);
  }

  logout() {
    this.closeMenus();
    this.auth.logout();
    this.router.navigate(['/']);
  }
}