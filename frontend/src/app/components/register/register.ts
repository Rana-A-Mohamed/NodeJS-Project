import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container animate-fade-in-down">
      <div class="card auth-card">
        <div class="text-center mb-6">
          <h2 class="text-2xl font-bold">Create an Account</h2>
          <p class="text-muted">Start learning with EduSphere today</p>
        </div>

        <div *ngIf="error" class="alert alert-danger mb-4">
          {{ error }}
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label" for="name">Full Name</label>
            <input type="text" id="name" class="form-input" formControlName="name" placeholder="John Doe" [class.error]="registerForm.get('name')?.invalid && registerForm.get('name')?.touched">
          </div>

          <div class="form-group">
            <label class="form-label" for="email">Email</label>
            <input type="email" id="email" class="form-input" formControlName="email" placeholder="you@example.com" [class.error]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
            <small class="text-danger" *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">Please enter a valid email.</small>
          </div>
          
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-input" formControlName="password" placeholder="••••••••" [class.error]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
            <small class="text-danger" *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">Minimum 6 characters required.</small>
          </div>
          
          <div class="form-group mb-6">
            <label class="form-label">I want to:</label>
            <div class="flex gap-4">
              <label class="flex align-center gap-2 cursor-pointer role-label">
                <input type="radio" formControlName="role" value="student"> 
                <span>Learn (Student)</span>
              </label>
              <label class="flex align-center gap-2 cursor-pointer role-label">
                <input type="radio" formControlName="role" value="instructor"> 
                <span>Teach (Instructor)</span>
              </label>
            </div>
          </div>

          <button type="submit" class="btn btn-primary w-full" [disabled]="registerForm.invalid || isLoading">
            {{ isLoading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <p class="text-center mt-6 text-muted text-sm">
          Already have an account? <a routerLink="/login" class="text-primary font-medium hover-underline">Sign in</a>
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
      padding: 2rem 0;
    }
    .auth-card {
      width: 100%;
      max-width: 440px;
      padding: 2.5rem;
    }
    .w-full { width: 100%; }
    .text-2xl { font-size: 1.5rem; }
    .alert { padding: 1rem; border-radius: 0.5rem; font-size: 0.875rem; }
    .alert-danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.2); }
    .text-danger { color: var(--danger); font-size: 0.8rem; margin-top: 0.25rem; display: block; }
    .form-input.error { border-color: var(--danger); }
    .hover-underline:hover { text-decoration: underline; }
    .role-label {
      padding: 0.75rem 1rem;
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      flex: 1;
      justify-content: center;
      background: var(--surface);
      transition: all 0.2s;
    }
    .role-label:hover { border-color: var(--primary); }
    input[type="radio"]:checked + span { color: var(--primary); font-weight: 500; }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['student', Validators.required]
    });
  }

  onSubmit() {
    if (this.registerForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    
    this.auth.register(this.registerForm.value).subscribe({
      next: () => this.isLoading = false,
      error: (err) => {
        this.isLoading = false;
        this.error = err.error?.message || 'Registration failed.';
      }
    });
  }
}
