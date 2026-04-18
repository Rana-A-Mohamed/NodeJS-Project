import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CourseService } from '../../services/course';

@Component({
  selector: 'app-lesson-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="container py-8 animate-fade-in-up max-w-3xl">
      <div class="card p-8 bg-surface border border-border">
          <div class="flex justify-between align-center mb-6">
              <h1 class="text-3xl font-bold">Add New Lesson</h1>
              <button class="btn btn-sm btn-outline" (click)="goBack()">Cancel</button>
          </div>
          
          <div *ngIf="error" class="alert alert-danger mb-4">
            {{ error }}
          </div>

          <form [formGroup]="lessonForm" (ngSubmit)="onSubmit()">
            <div class="form-group">
              <label class="form-label">Lesson Title</label>
              <input type="text" class="form-input" formControlName="title" placeholder="E.g., 01 - Getting Started with Middleware" [class.error]="lessonForm.get('title')?.invalid && lessonForm.get('title')?.touched">
              <small class="text-danger" *ngIf="lessonForm.get('title')?.invalid && lessonForm.get('title')?.touched">
                Title must be at least 3 characters.
              </small>
            </div>

            <div class="form-group">
              <label class="form-label">Detailed Content</label>
              <textarea class="form-input" rows="8" formControlName="content" placeholder="Paste lesson script, detailed notes, or code snippets here..." [class.error]="lessonForm.get('content')?.invalid && lessonForm.get('content')?.touched"></textarea>
              <small class="text-danger" *ngIf="lessonForm.get('content')?.invalid && lessonForm.get('content')?.touched">
                Content must be at least 10 characters long.
              </small>
            </div>

            <div class="grid grid-cols-2 gap-4">
                <div class="form-group">
                  <label class="form-label">Order</label>
                  <input type="number" class="form-input" formControlName="order" placeholder="1, 2, 3..." [class.error]="lessonForm.get('order')?.invalid && lessonForm.get('order')?.touched">
                </div>
                
                <div class="form-group">
                  <label class="form-label">Duration (Minutes)</label>
                  <input type="number" class="form-input" formControlName="duration" placeholder="15" [class.error]="lessonForm.get('duration')?.invalid && lessonForm.get('duration')?.touched">
                </div>
            </div>

            <div class="form-group mt-4 flex align-center gap-3 bg-surface-hover p-4 rounded">
                <input type="checkbox" id="isFree" formControlName="isFree">
                <label for="isFree" class="cursor-pointer font-medium mb-0">Free Preview Lesson</label>
            </div>

            <div class="mt-8">
              <button type="submit" class="btn btn-primary w-full btn-lg" [disabled]="lessonForm.invalid || isLoading">
                {{ isLoading ? 'Publishing Lesson...' : '🚀 Publish Lesson to Course' }}
              </button>
            </div>
          </form>
      </div>
    </div>
  `,
  styles: [`
    .max-w-3xl { max-width: 48rem; margin-left: auto; margin-right: auto; }
    .bg-surface-hover { background: var(--surface-hover); }
    .w-full { width: 100%; }
    .mb-0 { margin-bottom: 0; }
    .gap-3 { gap: 0.75rem; }
    .alert-danger { background: rgba(239, 68, 68, 0.1); color: var(--danger); padding: 1rem; border-radius: 0.5rem; border: 1px solid rgba(239,68,68,0.2);}
    .text-danger { color: var(--danger); font-size: 0.8rem; margin-top: 0.25rem; display: block; }
    .form-input.error { border-color: var(--danger); }
  `]
})
export class LessonFormComponent implements OnInit {
  lessonForm: FormGroup;
  courseId: string = '';
  isLoading = false;
  error = '';

  constructor(
    private fb: FormBuilder, 
    private courseService: CourseService, 
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.lessonForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(10)]],
      order: [1, [Validators.required, Validators.min(1)]],
      duration: [10, [Validators.required, Validators.min(1)]],
      isFree: [false]
    });
  }

  ngOnInit() {
    this.courseId = this.route.snapshot.paramMap.get('id') || '';
    if (!this.courseId) {
      this.router.navigate(['/dashboard']);
    }

    // Try to auto-increment order based on existing lessons count
    this.courseService.getCourse(this.courseId).subscribe({
        next: (res: any) => {
            if (res.course && res.course.lessonsCount) {
                this.lessonForm.patchValue({ order: res.course.lessonsCount + 1 });
            }
        }
    });
  }

  goBack() {
      this.router.navigate(['/courses', this.courseId]);
  }

  onSubmit() {
    if (this.lessonForm.invalid) return;
    this.isLoading = true;
    this.error = '';
    
    this.courseService.createLesson(this.courseId, this.lessonForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/courses', this.courseId]);
      },
      error: (err: any) => {
        this.isLoading = false;
        this.error = err.error?.message || 'Failed to add lesson';
      }
    });
  }
}
