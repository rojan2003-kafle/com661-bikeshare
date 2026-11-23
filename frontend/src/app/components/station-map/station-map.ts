import { Component } from '@angular/core';
import * as L from 'leaflet';
import { StationData } from '../../services/station-data';

@Component({
  imports: [],
  selector: 'app-station-map',
  styleUrl: './station-map.css',
  templateUrl: './station-map.html',
})
export class StationMap {
  private map!: L.Map;

  constructor(private stationData: StationData) { }

  ngAfterViewInit() {
    // centre on Charing Cross, London
    this.map = L.map('map').setView([51.5073, -0.1276], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.stationData.getAllStations().subscribe(stations => {
      stations.forEach(station => this.addMarker(station));
    });
  }

  ngOnDestroy() {
    this.map?.remove();          // clean up when leaving the page
  }

  // traffic-light colours: green = go, amber = hurry, red = stop
  colourFor(station: any) {
    if (station.bikes_available === 0) return '#dc3545';
    if (station.bikes_available <= 3) return '#ffc107';
    return '#198754';
  }

  addMarker(station: any) {
    const [lng, lat] = station.location.coordinates;     // GeoJSON stores [lng, lat]
    L.circleMarker([lat, lng], {
      radius: 9,
      color: '#ffffff',
      weight: 2,
      fillColor: this.colourFor(station),
      fillOpacity: 0.9
    })
      .addTo(this.map)
      .bindPopup(`
        <strong>${station.name}</strong><br>
        Bikes available: ${station.bikes_available}<br>
        Free docks: ${station.free_docks}<br>
        <a href="/stations/${station.station_id}">View station</a>
      `);
  }
}