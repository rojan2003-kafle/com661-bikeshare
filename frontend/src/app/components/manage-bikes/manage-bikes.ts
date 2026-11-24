import { Component, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AdminData } from '../../services/admin-data';

const STATION_ID = /^ST\d{3,6}$/;          // same format the API checks (check_id)

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-manage-bikes',
  styleUrl: './manage-bikes.css',
  templateUrl: './manage-bikes.html',
})
export class ManageBikes {
  bikes = signal<any[]>([]);
  page = signal(1);
  lastPage = signal(1);
  total = signal(0);
  filters: any = {};
  adding = signal(false);
  editingId = signal<string | null>(null);
  message = signal('');
  error = signal('');
  pageSize = 10;

  addForm = new FormGroup({
    type: new FormControl('standard', [Validators.required]),
    station_id: new FormControl('', [Validators.required, Validators.pattern(STATION_ID)]),
    battery_level: new FormControl<number | null>(100, [Validators.min(0), Validators.max(100), Validators.pattern(/^\d+$/)])
  });

  editForm = new FormGroup({
    station_id: new FormControl('', [Validators.required, Validators.pattern(STATION_ID)]),
    status: new FormControl('available'),
    battery_level: new FormControl<number | null>(null, [Validators.min(0), Validators.max(100), Validators.pattern(/^\d+$/)])
  });

  constructor(private adminData: AdminData) { }

  ngOnInit() {
    this.loadPage();
  }

  loadPage() {
    this.adminData.getBikes(this.page(), this.pageSize, this.filters).subscribe({
      next: response => {
        this.bikes.set(response.data);
        this.total.set(response.total);
        this.lastPage.set(Math.max(1, response.total_pages));
      },
      error: err => this.error.set(err.error?.error || 'Could not load the bikes')   // e.g. bad station ID
    });
  }

  setFilter(key: string, value: string) {
    this.filters[key] = value;
    this.page.set(1);
    this.error.set('');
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

  showAdd(field: string) {
    const c = this.addForm.get(field)!;
    return c.touched && c.invalid;
  }

  showEdit(field: string) {
    const c = this.editForm.get(field)!;
    return c.touched && c.invalid;
  }

  private clearMessages() {
    this.message.set('');
    this.error.set('');
  }

  // ---------- add ----------
  startAdd() {
    this.clearMessages();
    this.addForm.reset({ type: 'standard', station_id: '', battery_level: 100 });
    this.adding.set(true);
  }

  saveNew() {
    this.addForm.markAllAsTouched();
    if (this.addForm.invalid) {
      return;
    }
    this.clearMessages();
    const v = this.addForm.value;
    const bike: any = { type: v.type, station_id: v.station_id!.toUpperCase() };
    if (v.type === 'electric') {
      bike.battery_level = v.battery_level;     // the API rejects a battery on a standard bike
    }
    this.adminData.addBike(bike).subscribe({
      next: response => {
        this.message.set(`Bike ${response.bike.bike_id} added at ${response.bike.station_id}`);
        this.adding.set(false);
        this.loadPage();
      },
      error: err => this.error.set(err.error?.error || 'Could not add the bike')   // e.g. station full
    });
  }

  // ---------- edit / move ----------
  startEdit(bike: any) {
    this.clearMessages();
    this.editingId.set(bike.bike_id);
    this.editForm.reset({ station_id: bike.station_id, status: bike.status, battery_level: bike.battery_level });
  }

  saveEdit(bike: any) {
    this.editForm.markAllAsTouched();
    if (this.editForm.invalid) {
      return;
    }
    // only send what actually changed
    const v = this.editForm.value;
    const changes: any = {};
    if (v.station_id!.toUpperCase() !== bike.station_id) changes.station_id = v.station_id!.toUpperCase();
    if (v.status !== bike.status) changes.status = v.status;
    if (bike.type === 'electric' && v.battery_level !== bike.battery_level) changes.battery_level = v.battery_level;
    if (Object.keys(changes).length === 0) {
      this.editingId.set(null);
      return;
    }
    this.clearMessages();
    this.adminData.editBike(bike.bike_id, changes).subscribe({
      next: () => {
        this.message.set(changes.station_id ? `Bike ${bike.bike_id} moved to ${changes.station_id}`
                                            : `Bike ${bike.bike_id} updated`);
        this.editingId.set(null);
        this.loadPage();
      },
      error: err => this.error.set(err.error?.error || 'Could not update the bike')   // e.g. station full
    });
  }

  // ---------- delete ----------
  remove(bike: any) {
    if (!confirm(`Delete bike ${bike.bike_id}? This cannot be undone.`)) {
      return;
    }
    this.clearMessages();
    this.adminData.deleteBike(bike.bike_id).subscribe({
      next: () => {
        this.message.set(`Bike ${bike.bike_id} deleted`);
        this.loadPage();
      },
      error: err => this.error.set(err.error?.error || 'Could not delete the bike')
    });
  }

  // ---------- labels ----------
  // battery: green = fine, amber = getting low, red = too low to hire (under 20%)
  batteryCss(level: number) {
    if (level < 20) return 'text-bg-danger';
    if (level < 50) return 'text-bg-warning';
    return 'text-bg-success';
  }

  statusText(status: string) {
    return { available: 'Available', in_use: 'In use', reserved: 'Reserved', under_repair: 'Under repair' }[status] || status;
  }

  statusCss(status: string) {
    if (status === 'available') return 'text-bg-success';
    if (status === 'under_repair') return 'text-bg-danger';
    return 'text-bg-info';                       // in use / reserved
  }
}