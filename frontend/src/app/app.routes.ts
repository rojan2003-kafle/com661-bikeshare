import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Stations } from './components/stations/stations';
import { Station } from './components/stations/station/station';
import { Login } from './components/login/login';
import { MyRide } from './components/my-ride/my-ride';
import { StationMap } from './components/station-map/station-map';
import { RideHistory } from './components/ride-history/ride-history';
import { Plans } from './components/plans/plans';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'stations', component: Stations },
  { path: 'stations/:id', component: Station },
  { path: 'map', component: StationMap },
  { path: 'plans', component: Plans },
  { path: 'login', component: Login },
  { path: 'my-ride', component: MyRide },
  { path: 'history', component: RideHistory }
];