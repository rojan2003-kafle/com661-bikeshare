import { Component, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet';
import { StationData } from '../../services/station-data';

const LONDON: [number, number] = [51.5073, -0.1276];      // Charing Cross
const ROUTE_URL = 'https://routing.openstreetmap.de/routed-foot/route/v1/driving';

@Component({
  imports: [RouterLink],
  selector: 'app-station-map',
  styleUrl: './station-map.css',
  templateUrl: './station-map.html',
})
export class StationMap {
  private map!: L.Map;
  private meMarker?: L.CircleMarker;
  private routeLine?: L.Polyline;

  myLocation = signal<[number, number] | null>(null);
  usingDemoLocation = signal(false);
  nearby = signal<any[]>([]);
  route = signal<any>(null);        // { name, station_id, km, minutes, straight }
  status = signal('');

  constructor(private stationData: StationData, private http: HttpClient) { }

  ngAfterViewInit() {
    this.map = L.map('map').setView(LONDON, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    this.stationData.getAllStations().subscribe(stations => {
      stations.forEach(station => this.addMarker(station));
    });
  }

  ngOnDestroy() {
    this.map?.remove();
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
      radius: 9, color: '#ffffff', weight: 2,
      fillColor: this.colourFor(station), fillOpacity: 0.9
    })
      .addTo(this.map)
      .bindPopup(`
        <strong>${station.name}</strong><br>
        Bikes available: ${station.bikes_available}<br>
        Free docks: ${station.free_docks}<br>
        <a href="/stations/${station.station_id}">View station</a>
      `)
      .on('click', () => this.showRoute(station));        // draw the way there
  }

  // ---------- where am I? ----------
  locate(): Promise<[number, number]> {
    if (this.myLocation()) {
      return Promise.resolve(this.myLocation()!);
    }
    this.status.set('Finding your location…');
    return new Promise(resolve => {
      const useDemo = () => {
        this.usingDemoLocation.set(true);
        this.setMyLocation(LONDON);
        resolve(LONDON);
      };
      if (!navigator.geolocation) {
        useDemo();
        return;
      }
      navigator.geolocation.getCurrentPosition(
        position => {
          const here: [number, number] = [position.coords.latitude, position.coords.longitude];
          // the bikes are in London - if you are more than 30 km away, use the demo location
          if (this.map.distance(here, LONDON) > 30000) {
            useDemo();
          } else {
            this.setMyLocation(here);
            resolve(here);
          }
        },
        () => useDemo(),                                   // permission denied or no signal
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }

  setMyLocation(here: [number, number]) {
    this.myLocation.set(here);
    this.meMarker?.remove();
    this.meMarker = L.circleMarker(here, {
      radius: 10, color: '#ffffff', weight: 3, fillColor: '#0d6efd', fillOpacity: 1
    }).addTo(this.map).bindTooltip('You are here');
    this.status.set('');
  }

  // ---------- nearest stations ----------
  async findNearby() {
    const [lat, lng] = await this.locate();
    this.map.setView([lat, lng], 15);
    this.stationData.getNearby(lat, lng).subscribe(response => {
      if (response.stations.length) {
        this.showNearby(response.stations, '');
        return;
      }
      // nothing within 1.5 km: look further out, up to 10 km
      this.stationData.getNearby(lat, lng, 10000).subscribe(wider => {
        this.map.setView([lat, lng], 13);
        this.showNearby(wider.stations, wider.stations.length
          ? 'No stations with bikes within 1.5 km of you, so these are the nearest within 10 km.'
          : 'No stations with bikes within 10 km of you.');
      });
    });
  }

  showNearby(stations: any[], message: string) {
    this.nearby.set(stations);
    this.status.set(message);
    setTimeout(() => this.map.invalidateSize());          // the map got narrower
  }

  // ---------- the way there ----------
  async showRoute(station: any) {
    const [lat, lng] = await this.locate();
    const [sLng, sLat] = station.location.coordinates;
    this.status.set('Working out the route…');

    // the routing service also uses lng,lat order
    this.http.get<any>(`${ROUTE_URL}/${lng},${lat};${sLng},${sLat}?overview=full&geometries=geojson`)
      .subscribe({
        next: response => {
          const best = response.routes[0];
          const path = best.geometry.coordinates.map((c: number[]) => [c[1], c[0]] as [number, number]);
          this.drawLine(path, false);
          this.route.set({
            name: station.name, station_id: station.station_id,
            km: (best.distance / 1000).toFixed(2),
            minutes: Math.max(1, Math.round(best.duration / 60)),
            straight: false
          });
          this.status.set('');
        },
        error: () => {
          // routing service unavailable: fall back to a straight dashed line
          const metres = this.map.distance([lat, lng], [sLat, sLng]);
          this.drawLine([[lat, lng], [sLat, sLng]], true);
          this.route.set({
            name: station.name, station_id: station.station_id,
            km: (metres / 1000).toFixed(2),
            minutes: Math.max(1, Math.round(metres / 80)),   // about 80 m per minute walking
            straight: true
          });
          this.status.set('');
        }
      });
  }

  drawLine(path: [number, number][], dashed: boolean) {
    this.routeLine?.remove();
    this.routeLine = L.polyline(path, {
      color: '#0d6efd', weight: 5, opacity: 0.8, dashArray: dashed ? '6 8' : undefined
    }).addTo(this.map);
    this.map.fitBounds(this.routeLine.getBounds(), { padding: [40, 40] });
  }

  clearRoute() {
    this.routeLine?.remove();
    this.route.set(null);
  }
}