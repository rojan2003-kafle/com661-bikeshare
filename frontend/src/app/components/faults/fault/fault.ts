import { Component, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { MaintenanceData } from '../../../services/maintenance-data';
import { Auth } from '../../../services/auth';

@Component({
  imports: [RouterLink, DatePipe, ReactiveFormsModule],
  selector: 'app-fault',
  styleUrl: './fault.css',
  templateUrl: './fault.html',
})
export class Fault {
  fault = signal<any>(null);
  editingId = signal<string | null>(null);     // which note is being edited
  message = signal('');
  error = signal('');
  reportId = '';

  // same rule as the API: a note is 2-500 characters
  noteForm = new FormGroup({
    note: new FormControl('', [Validators.required, Validators.minLength(2), Validators.maxLength(500)])
  });

  constructor(private route: ActivatedRoute,
              private maintenanceData: MaintenanceData,
              public auth: Auth) { }

  ngOnInit() {
    this.reportId = this.route.snapshot.paramMap.get('id') || '';
    this.load();
  }

  load() {
    this.maintenanceData.getFault(this.reportId).subscribe({
      next: report => this.fault.set(report),
      error: err => this.error.set(err.error?.error || 'Could not load this fault')
    });
  }

  // run an action, show the API's message, then reload the report
  private run(request: any) {
    this.message.set('');
    this.error.set('');
    request.subscribe({
      next: (response: any) => {
        this.message.set(response?.message || 'Done');
        this.load();
      },
      error: (err: any) => this.error.set(err.error?.error || 'Something went wrong')
    });
  }

  assign() {
    this.run(this.maintenanceData.assignToMe(this.reportId));
  }

  resolve() {
    if (confirm('Mark this fault as resolved? The bike goes back into service if it has no other faults.')) {
      this.run(this.maintenanceData.resolve(this.reportId));
    }
  }

  // ---------- notes ----------
  addNote() {
    this.noteForm.markAllAsTouched();
    if (this.noteForm.invalid) {
      return;
    }
    this.run(this.maintenanceData.addNote(this.reportId, this.noteForm.value.note!));
    this.noteForm.reset({ note: '' });
  }

  saveEdit(noteId: string, text: string) {
    if (text.trim().length < 2 || text.length > 500) {
      this.error.set('A note must be 2–500 characters');
      return;
    }
    this.editingId.set(null);
    this.run(this.maintenanceData.editNote(this.reportId, noteId, text));
  }

  deleteNote(noteId: string) {
    if (confirm('Delete this note?')) {
      this.run(this.maintenanceData.deleteNote(this.reportId, noteId));
    }
  }

  // ---------- labels ----------
  statusText(status: string) {
    if (status === 'in_progress') return 'In progress';
    return status === 'resolved' ? 'Resolved' : 'Open';
  }

  statusCss(status: string) {
    if (status === 'resolved') return 'text-bg-success';
    return status === 'in_progress' ? 'text-bg-warning' : 'text-bg-danger';
  }
}