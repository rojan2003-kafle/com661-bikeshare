import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StationData } from '../../../services/station-data';
import { Auth } from '../../../services/auth';

@Component({
  imports: [RouterLink],
  selector: 'app-station',
  styleUrl: './station.css',
  templateUrl: './station.html',
})
export class Station {
  station = signal<any>(null);
  message = signal('');
  error = signal('');

  constructor(private stationData: StationData,
              private route: ActivatedRoute,
              public auth: Auth) { }

  ngOnInit() {
    this.loadStation();
  }

  loadStation() {
    this.stationData.getStation(this.route.snapshot.paramMap.get('id'))
      .subscribe(response => this.station.set(response));
  }

  reserve(bikeId: string) {
    this.message.set('');
    this.error.set('');
    this.stationData.reserveBike(bikeId).subscribe({
      next: response => {
        this.message.set(response.message);
        this.loadStation();          // refresh so the bike disappears from the list
      },
      error: err => this.error.set(err.error?.error || 'Could not reserve this bike')
    });
  }
}