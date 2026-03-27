import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.css',
})
export class AuthPageComponent {
  readonly mode = signal<'login' | 'register'>('login');
  readonly loading = signal(false);
  readonly message = signal('');

  readonly form = this.formBuilder.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {
    if (this.authService.isAuthenticated()) {
      void this.router.navigate(['/dashboard']);
      return;
    }

    const routeMode = this.route.snapshot.data['mode'] as 'login' | 'register' | undefined;
    this.setMode(routeMode === 'register' ? 'register' : 'login');
  }

  setMode(mode: 'login' | 'register') {
    this.mode.set(mode);
    this.message.set('');

    const nameControl = this.form.controls.name;
    if (mode === 'register') {
      nameControl.addValidators([Validators.required, Validators.minLength(2)]);
    } else {
      nameControl.clearValidators();
      nameControl.setValue('');
    }
    nameControl.updateValueAndValidity();
  }

  navigateTo(mode: 'login' | 'register') {
    void this.router.navigate([mode === 'login' ? '/login' : '/signup']);
  }

  submit() {
    this.message.set('');

    if (this.mode() === 'register') {
      this.form.controls.name.addValidators([Validators.required, Validators.minLength(2)]);
      this.form.controls.name.updateValueAndValidity();
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const request$ =
      this.mode() === 'login'
        ? this.authService.login({
            email: this.form.controls.email.value ?? '',
            password: this.form.controls.password.value ?? '',
          })
        : this.authService.register({
            name: this.form.controls.name.value ?? '',
            email: this.form.controls.email.value ?? '',
            password: this.form.controls.password.value ?? '',
          });

    request$
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => void this.router.navigate(['/dashboard']),
        error: (error: HttpErrorResponse) => {
          const backendMessage =
            typeof error.error === 'string'
              ? error.error
              : error.error?.message;

          const fallbackMessage =
            error.status === 0
              ? 'Backend server is not reachable on port 5000. Start it with: npm run server'
              : `Request failed with status ${error.status}.`;

          this.message.set(backendMessage || fallbackMessage);
        },
      });
  }
}
