import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container py-8 animate-fade-in-up" *ngIf="!isLoading && course">
      
      <!-- Course Header -->
      <div class="card mb-8">
        <div class="flex justify-between align-center mb-4">
          <span class="badge">{{ course.category }}</span>
          <span class="text-2xl font-bold text-primary">\${{ course.price }}</span>
        </div>
        <h1 class="text-4xl mb-4">{{ course.title }}</h1>
        <p class="text-muted text-lg mb-6 max-w-3xl">{{ course.description }}</p>
        
        <div class="flex gap-6 align-center flex-wrap">
          <div class="flex align-center gap-2">
            <div class="avatar bg-primary"></div>
            <div>
              <div class="text-sm text-muted">Instructor</div>
              <div class="font-medium">{{ course.instructor?.name }}</div>
            </div>
          </div>
          <div class="border-l pl-6">
            <div class="text-sm text-muted">Rating</div>
            <div class="font-medium">⭐ {{ course.ratingsAverage }} ({{ course.ratingsCount }} reviews)</div>
          </div>
          <div class="border-l pl-6">
            <div class="text-sm text-muted">Students</div>
            <div class="font-medium">👥 {{ course.enrollmentCount }}</div>
          </div>
        </div>

        <div class="mt-8 pt-8 border-t flex justify-end">
          <ng-container *ngIf="!auth.isAuthenticated()">
            <a routerLink="/login" class="btn btn-primary">Login to Enroll</a>
          </ng-container>
          
          <ng-container *ngIf="auth.isAuthenticated()">
            <button class="btn btn-primary" *ngIf="!isEnrolled && auth.currentUser()?.role === 'student'" (click)="enroll()">
              Enroll Now
            </button>
            <div class="badge-success badge text-lg" *ngIf="isEnrolled">
              ✅ You are enrolled in this course
            </div>
            <div class="text-muted" *ngIf="auth.currentUser()?.role === 'instructor'">
              Instructors cannot enroll.
            </div>
          </ng-container>
        </div>
      </div>

      <!-- Curriculum -->
      <h2 class="text-2xl mb-4">Curriculum</h2>
      
      <div class="alert alert-info mb-4" *ngIf="!isEnrolled">
        Only free lessons are available. Enroll to unlock all content.
      </div>

      <div class="card p-0 overflow-hidden mb-8">
        <div class="lesson-item flex justify-between align-center p-4 border-b" 
             *ngFor="let lesson of course.lessons">
          <div class="flex align-center gap-4">
            <div class="lesson-num">{{ lesson.order }}</div>
            <div>
              <div class="font-medium flex align-center gap-2">
                {{ lesson.title }}
                <span class="badge text-xs" *ngIf="lesson.isFree">Free Preview</span>
                <span class="badge badge-lock text-xs" *ngIf="!lesson.isFree && !isEnrolled">🔒 Locked</span>
              </div>
            </div>
          </div>
          <div class="text-muted text-sm">{{ lesson.duration }} min</div>
        </div>
        <div *ngIf="!course.lessons?.length" class="p-8 text-center text-muted">
          No lessons published yet.
        </div>
      </div>
      
    </div>

    <!-- Loading State -->
    <div *ngIf="isLoading" class="text-center py-12">
      <div class="spinner"></div>
    </div>
  `,
  styles: [`
    .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mt-8 { margin-top: 2rem; }
    .p-0 { padding: 0; }
    .p-4 { padding: 1rem; }
    .p-8 { padding: 2rem; }
    .pt-8 { padding-top: 2rem; }
    .pl-6 { padding-left: 1.5rem; }
    
    .text-4xl { font-size: 2.25rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.02em; }
    .text-2xl { font-size: 1.5rem; font-weight: 600; }
    .text-lg { font-size: 1.125rem; }
    .text-xs { font-size: 0.75rem; }
    .max-w-3xl { max-width: 48rem; }
    .border-l { border-left: 1px solid var(--border); }
    .border-b { border-bottom: 1px solid var(--border); }
    .border-t { border-top: 1px solid var(--border); }
    
    .badge {
      background: rgba(99, 102, 241, 0.1); color: var(--primary);
      padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-weight: 500;
    }
    .badge-success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .badge-lock { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    
    .alert-info { background: rgba(59, 130, 246, 0.1); color: #3b82f6; padding: 1rem; border-radius: 0.5rem; }
    
    .avatar { width: 40px; height: 40px; border-radius: 50%; }
    .bg-primary { background: var(--primary); }
    
    .lesson-item:last-child { border-bottom: none; }
    .lesson-item:hover { background: rgba(255,255,255,0.02); }
    .lesson-num { 
      width: 32px; height: 32px; border-radius: 50%; 
      background: var(--surface-hover); 
      display: flex; align-items: center; justify-content: center;
      font-weight: 600; font-size: 0.875rem;
    }
    
    .flex-wrap { flex-wrap: wrap; }
    .spinner {
      width: 40px; height: 40px; margin: 0 auto;
      border: 3px solid rgba(99,102,241,0.3); border-radius: 50%;
      border-top-color: var(--primary); animation: spin 1s infinite linear;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class CourseDetailComponent implements OnInit {
  course: any = null;
  isEnrolled = false;
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    public auth: AuthService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCourse(id);
    }
  }

  loadCourse(id: string) {
    this.courseService.getCourse(id).subscribe({
      next: (res: any) => {
        this.course = res.course;
        this.isEnrolled = res.isEnrolled;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  enroll() {
    if (!this.course) return;
    this.courseService.enroll(this.course._id).subscribe({
      next: () => {
        this.isEnrolled = true;
      },
      error: (err) => alert(err.error?.message || 'Enrollment failed')
    });
  }
}
