import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';

import { Register } from './register';

const API = 'http://localhost:5001/api/v1.0';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http = TestBed.inject(HttpTestingController);
    // don't really change page during the tests
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('rejects an invalid email address', () => {
    component.form.controls.email.setValue('not-an-email');
    expect(component.form.controls.email.valid).toBe(false);
  });

  it('needs a password of 8+ characters with a letter and a number', () => {
    const password = component.form.controls.password;
    password.setValue('short1');
    expect(password.valid).toBe(false);          // too short
    password.setValue('onlyletters');
    expect(password.valid).toBe(false);          // no number
    password.setValue('Passw0rd1');
    expect(password.valid).toBe(true);
  });

  it('does not send anything when the passwords do not match', () => {
    component.form.setValue({ name: 'New Rider', email: 'new@example.com', password: 'Passw0rd1', confirm: 'Passw0rd2' });
    expect(component.passwordsMatch()).toBe(false);
    component.register();
    http.expectNone(`${API}/auth/register`);
  });

  it('shows the red messages once the form has been submitted empty', () => {
    component.register();
    fixture.detectChanges();
    expect(component.show('name')).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('.invalid-feedback').length).toBeGreaterThan(0);
  });

  it('creates the account and then logs in', () => {
    component.form.setValue({ name: 'New Rider', email: 'new@example.com', password: 'Passw0rd1', confirm: 'Passw0rd1' });
    component.register();

    const register = http.expectOne(`${API}/auth/register`);
    expect(register.request.body).toEqual({ name: 'New Rider', email: 'new@example.com', password: 'Passw0rd1' });
    register.flush({ message: 'Account created' }, { status: 201, statusText: 'Created' });

    http.expectOne(`${API}/auth/login`).flush({ token: 't', user_id: 'U200', name: 'New Rider', role: 'rider' });
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/stations']);
  });

  it('shows the API message when the email is already used', () => {
    component.form.setValue({ name: 'New Rider', email: 'rider@bikeshare.test', password: 'Passw0rd1', confirm: 'Passw0rd1' });
    component.register();
    http.expectOne(`${API}/auth/register`)
        .flush({ error: 'An account with this email already exists' }, { status: 409, statusText: 'Conflict' });
    expect(component.error()).toBe('An account with this email already exists');
    expect(component.sending()).toBe(false);
  });
});
