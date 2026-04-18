import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container animate-fade-in-down">
      <div class="card auth-card">
        <div class="text-center mb-8">
          <div class="logo-icon mx-auto mb-4"></div>
          <h2 class="text-2xl font-bold">Welcome Back</h2>
          <p class="text-muted">Sign in to continue your learning journey</p>
        </div>

        <div *ngIf="error" class="alert alert-danger mb-4">
          {{ error }}
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label" for="email">Email</label>
            <input type="email" id="email" class="form-input" formControlName="email" placeholder="you@example.com" [class.error]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
            <small class="text-danger" *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">Please enter a valid email address.</small>
          </div>
          
          <div class="form-group mb-6">
            <label class="form-label flex justify-between" for="password">
              <span>Password</span>
            </label>
            <input type="password" id="password" class="form-input" formControlName="password" placeholder="••••••••" [class.error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
            <small class="text-danger" *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">Password is required.</small>
          </div>

          <button type="submit" class="btn btn-primary w-full" [disabled]="loginForm.invalid || isLoading">
            {{ isLoading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <p class="text-center mt-6 text-muted text-sm">
          Don't have an account? <a routerLink="/register" class="text-primary font-medium hover-underline">Register here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: calc(100vh - 80px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      padding: 2.5rem;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    .mx-auto { margin-left: auto; margin-right: auto; }
    .w-full { width: 100%; }
    .text-2xl { font-size: 1.5rem; }
    .logo-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      box-shadow: 0 8px 16px rgba(99, 102, 241, 0.3);
    }
    .alert {
      padding: 1rem;
      border-radius: 0.5rem;
      font-size: 0.875rem;
    }
    .alert-danger {
      background: rgba(239, 68, 68, 0.1);
      color: var(--danger);
      border: 1px solid rgba(239, 68, 68, 0.2);
    }
    .text-danger { color: var(--danger); font-size: 0.8rem; margin-top: 0.25rem; display: block; }
    .form-input.error { border-color: var(--danger); }
    .hover-underline:hover { text-decoration: underline; }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) return;
    
    this.isLoading = true;
    this.error = '';
    
    this.auth.login(this.loginForm.value).subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.error = err.error?.message || 'Login failed. Please try again.';
      }
    });
  }
}
