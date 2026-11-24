import { Component, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { StationData } from '../../services/station-data';
import { AdminData } from '../../services/admin-data';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-manage-stations',
  styleUrl: './manage-stations.css',
  templateUrl: './manage-stations.html',
})
export class ManageStations {
  stations = signal<any[]>([]);
  page = signal(1);
  lastPage = signal(1);
  searchText = signal('');
  showForm = signal(false);
  editingId = signal<string | null>(null);     // null = adding a new station
  message = signal('');
  error = signal('');

  // the same rules the API checks in read_station_fields()
  form = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]),
    address: new FormControl('', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]),
    lat: new FormControl<number | null>(null, [Validators.required, Validators.min(51.25), Validators.max(51.75)]),
    lng: new FormControl<number | null>(null, [Validators.required, Validators.min(-0.55), Validators.max(0.35)]),
    total_docks: new FormControl<number | null>(20, [Validators.required, Validators.min(1), Validators.max(100),
                                                     Validators.pattern(/^\d+$/)]),
    zone: new FormControl('', [Validators.required])
  });

  constructor(private stationData: StationData, private adminData: AdminData) { }

  ngOnInit() {
    this.loadPage();
  }

  loadPage() {
    this.stationData.getStations(this.page(), this.searchText()).subscribe(response => {
      this.stations.set(response.data);
      this.lastPage.set(Math.max(1, response.total_pages));
    });
  }

  search(text: string) {
    this.searchText.set(text.trim());
    this.page.set(1);
    this.loadPage();
  }

  nextPage() {
    if (this.page() < this.lastPage()) {
      this.page.set(this.page() + 1);
      this.loadPage();
    }
  }

  previousPage() {
    if (this.page() > 1) {
      this.page.set(this.page() - 1);
      this.loadPage();
    }
  }

  show(field: string) {
    const control = this.form.get(field)!;
    return control.touched && control.invalid;
  }

  private clearMessages() {
    this.message.set('');
    this.error.set('');
  }

  // ---------- add / edit ----------
  startAdd() {
    this.clearMessages();
    this.editingId.set(null);
    this.form.reset({ name: '', address: '', lat: null, lng: null, total_docks: 20, zone: '' });
    this.showForm.set(true);
  }

  startEdit(station: any) {
    this.clearMessages();
    this.editingId.set(station.station_id);
    const [lng, lat] = station.location.coordinates;      // GeoJSON stores [lng, lat]
    this.form.reset({ name: station.name, address: station.address, lat: lat, lng: lng,
                      total_docks: station.total_docks, zone: station.zone });
    this.showForm.set(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeForm() {
    this.showForm.set(false);
  }

  save() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.clearMessages();
    const values = this.form.value;
    const request = this.editingId()
      ? this.adminData.editStation(this.editingId()!, values)
      : this.adminData.addStation(values);
    request.subscribe({
      next: response => {
        this.message.set(this.editingId() ? `Station ${this.editingId()} updated`
                                          : `Station ${response.station.station_id} created`);
        this.showForm.set(false);
        this.loadPage();
      },
      // e.g. "12 bikes are docked here - total_docks can't be lower than that"
      error: err => this.error.set(err.error?.error || 'Could not save the station')
    });
  }

  // ---------- delete ----------
  remove(station: any) {
    if (!confirm(`Delete ${station.name}? This cannot be undone.`)) {
      return;
    }
    this.clearMessages();
    this.adminData.deleteStation(station.station_id).subscribe({
      next: () => {
        this.message.set(`Station ${station.station_id} deleted`);
        this.loadPage();
      },
      // the API refuses while bikes are still docked there
      error: err => this.error.set(err.error?.error || 'Could not delete the station')
    });
  }
}