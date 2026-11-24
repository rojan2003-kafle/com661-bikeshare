import { Component, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { FaultData } from '../../services/fault-data';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-report-problem',
  styleUrl: './report-problem.css',
  templateUrl: './report-problem.html',
})
export class ReportProblem {
  // used like:  <app-report-problem [bikeId]="'BK0001'" [bikeType]="'electric'" (done)="..."/>
  bikeId = input.required<string>();
  bikeType = input<string>('standard');
  done = output<string>();          // sends the success message back ('' = cancelled)

  error = signal('');
  sending = signal(false);

  // same rules as the API: an issue type from the list, description 3-500 characters
  form = new FormGroup({
    issue_type: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(500)])
  });

  issues() {
    const list = [
      { id: 'brakes', label: 'Brakes' },
      { id: 'tyre', label: 'Tyre' },
      { id: 'chain', label: 'Chain or gears' },
      { id: 'other', label: 'Something else' }
    ];
    if (this.bikeType() === 'electric') {
      list.splice(3, 0, { id: 'battery', label: 'Battery or motor' });   // only e-bikes have a battery
    }
    return list;
  }

  show(field: string) {
    const control = this.form.get(field)!;
    return control.touched && control.invalid;
  }

  send() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    this.error.set('');
    this.sending.set(true);
    this.faultData.report(this.bikeId(), this.form.value.issue_type!, this.form.value.description!)
      .subscribe({
        next: response => this.done.emit(response.message),   // "Thank you - the bike has been taken out of service"
        error: err => {
          this.sending.set(false);
          this.error.set(err.error?.error || 'Could not send your report');   // e.g. same fault already open
        }
      });
  }

  cancel() {
    this.done.emit('');
  }

  constructor(private faultData: FaultData) { }
}