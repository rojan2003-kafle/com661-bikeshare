import { AdminReviews } from './components/admin-reviews/admin-reviews';
import { ManageStations } from './components/manage-stations/manage-stations';
import { ManageBikes } from './components/manage-bikes/manage-bikes';
import { AdminDashboard } from './components/admin-dashboard/admin-dashboard';
import { Faults } from './components/faults/faults';
import { Fault } from './components/faults/fault/fault';
import { Receipt } from './components/receipt/receipt';
import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { Home } from './components/home/home';
import { Stations } from './components/stations/stations';
import { Station } from './components/stations/station/station';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { Profile } from './components/profile/profile';
import { MyRide } from './components/my-ride/my-ride';
import { StationMap } from './components/station-map/station-map';
import { RideHistory } from './components/ride-history/ride-history';
import { Plans } from './components/plans/plans';

export const routes: Routes = [
  // anyone
  { path: '', component: Home },
  { path: 'stations', component: Stations },
  { path: 'stations/:id', component: Station },
  { path: 'map', component: StationMap },
  { path: 'plans', component: Plans },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'manage/stations', component: ManageStations, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'manage/bikes', component: ManageBikes, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'manage/reviews', component: AdminReviews, canActivate: [authGuard], data: { roles: ['admin'] } },

  // logged in
  { path: 'profile', component: Profile, canActivate: [authGuard] },

  // riders only
  { path: 'my-ride', component: MyRide, canActivate: [authGuard], data: { roles: ['rider'] } },
  { path: 'history', component: RideHistory, canActivate: [authGuard], data: { roles: ['rider'] } },
  { path: 'receipt/:id', component: Receipt, canActivate: [authGuard] },

  // anything else -> home page
    // mechanics and admins
    { path: 'faults', component: Faults, canActivate: [authGuard], data: { roles: ['mechanic', 'admin'] } },
    { path: 'faults/:id', component: Fault, canActivate: [authGuard], data: { roles: ['mechanic', 'admin'] } },
      // admins only
  { path: 'dashboard', component: AdminDashboard, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: '**', redirectTo: '' }
];