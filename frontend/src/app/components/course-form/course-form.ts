import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CourseService } from '../../services/course';

@Component({
  selector: 'app-course-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container py-8 animate-fade-in-up max-w-3xl border border-border bg-surface p-8 mt-8 rounded-lg">
      <h1 class="text-3xl font-bold mb-6">Create New Course</h1>
      
      <div *ngIf="error" class="alert alert-danger mb-4">
        {{ error }}
      </div>

      <form [formGroup]="courseForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label class="form-label">Course Title</label>
          <input type="text" class="form-input" formControlName="title" placeholder="E.g., Advanced Node.js Masterclass" [class.error]="courseForm.get('title')?.invalid && courseForm.get('title')?.touched">
          <small class="text-danger" *ngIf="courseForm.get('title')?.invalid && courseForm.get('title')?.touched">
            Title must be at least 5 characters.
          </small>
        </div>

        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea class="form-input" rows="5" formControlName="description" placeholder="Describe what students will learn..." [class.error]="courseForm.get('description')?.invalid && courseForm.get('description')?.touched"></textarea>
          <small class="text-danger" *ngIf="courseForm.get('description')?.invalid && courseForm.get('description')?.touched">
            Description must be at least 20 characters long.
          </small>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="form-group">
            <label class="form-label">Category</label>
            <select class="form-input" formControlName="category">
              <option value="Web Development">Web Development</option>
              <option value="Mobile Development">Mobile Development</option>
              <option value="Data Science">Data Science</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="DevOps">DevOps</option>
              <option value="Other">Other</option>
            </select>
          </div>
          
          <div class="form-group">
            <label class="form-label">Level</label>
            <select class="form-input" formControlName="level">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Price (USD)</label>
          <input type="number" class="form-input" formControlName="price" placeholder="0.00" [class.error]="courseForm.get('price')?.invalid && courseForm.get('price')?.touched">
        </div>

        <div class="flex gap-4 mt-8">
          <button type="button" routerLink="/dashboard" class="btn btn-outline flex-1">Cancel</button>
          <button type="submit" class="btn btn-primary flex-1" [disabled]="courseForm.invalid || isLoading">
            {{ isLoading ? 'Creating...' : 'Create Course' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .max-w-3xl { max-width: 48rem; margin-left: auto; margin-right: auto; }
    .border { border: 1px solid var(--border); }
    .rounded-lg { border-radius: 1rem; }
    .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
    .p-8 { padding: 2rem; }
    .mt-8 { margin-top: 2rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .gap-4 { gap: 1rem; }
    .flex-1 { flex: 1; }
    
    .alert-danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(239,68,68,0.2);}
    .text-danger { color: var(--danger); font-size: 0.8rem; margin-top: 0.25rem; display: block; }
    .form-input.error { border-color: var(--danger); }
  `]
})
export class CourseFormComponent {
  courseForm: FormGroup;
  isLoading = false;
  error = '';

  constructor(private fb: FormBuilder, private courseService: CourseService, private router: Router) {
    this.courseForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      description: ['', [Validators.required, Validators.minLength(20)]],
      category: ['Web Development', Validators.required],
      level: ['beginner', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]]
    });
  }

  onSubmit() {
    if (this.courseForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    
    this.courseService.createCourse(this.courseForm.value).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        // Instructor now has to add lessons, we redirect to dashboard for now
        this.router.navigate(['/dashboard']);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.error = err.error?.message || 'Failed to create course';
      }
    });
  }
}
