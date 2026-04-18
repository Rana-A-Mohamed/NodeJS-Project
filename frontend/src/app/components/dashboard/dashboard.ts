import { Component, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CourseService } from '../../services/course';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container py-8 animate-fade-in-up">
      <div class="flex justify-between align-center mb-8" *ngIf="auth.isAuthenticated()">
        <div>
          <h1 class="text-3xl font-bold">Welcome Back, {{ auth.currentUser()?.name }}!</h1>
          <p class="text-muted">You are logged in as a <span class="badge text-xs">{{ auth.currentUser()?.role }}</span></p>
        </div>
        
        <div class="flex gap-4">
             <a *ngIf="isInstructor" routerLink="/courses/new" class="btn btn-primary">
                + Create New Course
             </a>
             <a routerLink="/courses" class="btn btn-outline">Browse All</a>
        </div>
      </div>

      <!-- Instructor Stats Grid -->
      <div *ngIf="isInstructor && stats" class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
           <div class="stat-card card shadow-sm">
                <div class="text-muted text-xs uppercase font-bold mb-1">Total Students</div>
                <div class="text-3xl font-bold text-primary">{{ stats.totalStudents }}</div>
           </div>
           <div class="stat-card card shadow-sm">
                <div class="text-muted text-xs uppercase font-bold mb-1">Avg Rating</div>
                <div class="text-3xl font-bold text-secondary">⭐ {{ stats.avgRating | number:'1.1-1' }}</div>
           </div>
           <div class="stat-card card shadow-sm">
                <div class="text-muted text-xs uppercase font-bold mb-1">Active Courses</div>
                <div class="text-3xl font-bold text-success">{{ stats.publishedCourses }}</div>
           </div>
           <div class="stat-card card shadow-sm">
                <div class="text-muted text-xs uppercase font-bold mb-1">Total Content</div>
                <div class="text-3xl font-bold">{{ stats.totalCourses }}</div>
           </div>
      </div>

      <div *ngIf="isLoading" class="text-center py-12">
        <div class="spinner"></div>
      </div>

      <ng-container *ngIf="!isLoading">
        
        <!-- Student Dashboard -->
        <div *ngIf="!isInstructor">
          <div class="flex justify-between align-center mb-6">
               <h2 class="text-2xl font-bold font-display">My Learning Journey</h2>
               <span class="text-muted text-sm">{{ items.length }} Courses Enrolled</span>
          </div>
          
          <div *ngIf="items.length === 0" class="card text-center py-12 text-muted dashed">
            <h3 class="text-xl mb-4 text-text">No enrollments yet</h3>
            <p class="mb-6 opacity-70">Start your primary journey by exploring our premium world-class courses.</p>
            <a routerLink="/courses" class="btn btn-primary px-8">Explore Catalog</a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div class="card p-0 overflow-hidden flex flex-col hover-lift border-0 shadow-lg" *ngFor="let item of items">
              <img [src]="'https://picsum.photos/seed/' + item.course._id + '/600/300'" class="course-thumb" alt="Course Thumbnail">
              <div class="p-6 flex-1 flex flex-col bg-surface">
                <div class="flex justify-between mb-4">
                    <span class="badge text-xs" [ngClass]="{'badge-success': item.status === 'completed', 'badge-active': item.status === 'active'}">
                      {{ item.status | titlecase }}
                    </span>
                    <span class="text-xs text-muted font-medium">{{ item.createdAt | date:'mediumDate' }}</span>
                </div>
                <h3 class="text-xl font-bold mb-6 flex-1 text-text">{{ item.course.title }}</h3>
                
                <div class="progress-bar-container mb-6">
                  <div class="flex justify-between text-xs text-muted mb-2">
                    <span class="font-medium">Curriculum Progress</span>
                    <span class="font-bold text-primary">{{ item.progressPercentage }}%</span>
                  </div>
                  <div class="progress-bg">
                    <div class="progress-fill" [style.width]="item.progressPercentage + '%'"></div>
                  </div>
                </div>
                
                <a [routerLink]="['/courses', item.course._id]" class="btn btn-primary w-full text-center mt-auto font-bold py-3">
                   {{ item.progressPercentage === 100 ? '✓ Completed • Review' : 'Continue Learning →' }}
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Instructor Dashboard -->
        <div *ngIf="isInstructor">
          <div class="flex justify-between align-center mb-6">
               <h2 class="text-2xl font-bold font-display">Manage My Courses</h2>
               <span class="text-muted text-sm font-medium">{{ items.length }} Courses Authored</span>
          </div>

          <div *ngIf="items.length === 0" class="card text-center py-12 text-muted dashed">
            <p class="mb-6 opacity-70">You haven't authored any courses yet. Share your expertise with the world!</p>
            <a routerLink="/courses/new" class="btn btn-primary px-8">+ Create Your First Course</a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div class="card p-0 overflow-hidden flex flex-col border-border-muted" *ngFor="let item of items">
              <img [src]="'https://picsum.photos/seed/' + item._id + '/600/300'" class="course-thumb" alt="Course Thumbnail">
              <div class="p-6 flex-1 flex flex-col bg-surface">
                <div class="flex justify-between align-center mb-4">
                  <span class="badge text-xs" [ngClass]="item.isPublished ? 'badge-success' : 'badge-draft'">
                    {{ item.isPublished ? 'Published' : 'Draft' }}
                  </span>
                  <span class="font-bold text-primary text-lg">\${{ item.price }}</span>
                </div>
                <h3 class="text-xl font-bold mb-6 text-text">{{ item.title }}</h3>
                
                <div class="grid grid-cols-2 gap-4 border-t border-border-muted pt-6 mt-auto">
                  <div class="text-center">
                    <div class="text-xs text-muted uppercase font-bold mb-1">Students</div>
                    <div class="font-bold text-xl text-text">{{ item.enrollmentCount }}</div>
                  </div>
                  <div class="text-center border-l border-border-muted">
                    <div class="text-xs text-muted uppercase font-bold mb-1">Avg Rating</div>
                    <div class="font-bold text-xl text-text">⭐ {{ item.ratingsAverage || '0.0' }}</div>
                  </div>
                </div>
                
                <div class="flex gap-3 mt-8">
                  <a [routerLink]="['/courses', item._id]" class="btn btn-primary flex-1 text-center font-bold">Manage Content</a>
                  <button class="btn btn-outline px-4" title="Analytics">📊</button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </ng-container>
    </div>
  `,
  styles: [`
    .container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }
    .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .mb-1 { margin-bottom: 0.25rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mb-12 { margin-bottom: 3rem; }
    .mt-auto { margin-top: auto; }
    .px-8 { padding-left: 2rem; padding-right: 2rem; }
    .p-0 { padding: 0; }
    .p-6 { padding: 1.5rem; }
    .pt-6 { padding-top: 1.5rem; }
    .w-full { width: 100%; display: block; }
    .flex-1 { flex: 1; }
    .border-0 { border: 0; }
    .border-t { border-top: 1px solid var(--border); }
    .border-l { border-left: 1px solid var(--border); }
    .border-border-muted { border-color: rgba(255,255,255,0.05); }
    .dashed { border: 2px dashed rgba(255,255,255,0.1); background: transparent; }
    
    .text-3xl { font-size: 1.875rem; }
    .text-2xl { font-size: 1.5rem; }
    .text-xl { font-size: 1.25rem; }
    .text-lg { font-size: 1.125rem; }
    .text-text { color: var(--text); }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--primary); }
    .text-secondary { color: var(--secondary); }
    .text-success { color: var(--success); }
    .text-xs { font-size: 0.75rem; }
    
    .font-display { font-family: 'Outfit', sans-serif; letter-spacing: -0.01em; }
    
    .badge { padding: 0.25rem 0.6rem; border-radius: 0.5rem; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; }
    .badge-success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .badge-active { background: rgba(99, 102, 241, 0.1); color: var(--primary); }
    .badge-draft { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    
    .stat-card { background: var(--surface); border: 1px solid var(--border); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
    .stat-card:hover { transform: translateY(-5px); border-color: var(--primary); box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3); }

    .progress-bg { height: 10px; background: rgba(255,255,255,0.05); border-radius: 10px; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--secondary)); border-radius: 10px; transition: width 0.8s ease-in-out; }

    .course-thumb { height: 200px; width: 100%; object-fit: cover; display: block; filter: brightness(0.9); transition: filter 0.3s; }
    .hover-lift { transition: all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1); }
    .hover-lift:hover { transform: translateY(-12px); box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.5); }
    .hover-lift:hover .course-thumb { filter: brightness(1.1); }
    
    .spinner {
      width: 48px; height: 48px; margin: 0 auto;
      border: 4px solid rgba(99,102,241,0.1); border-radius: 50%;
      border-top-color: var(--primary); animation: spin 0.8s infinite linear;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class DashboardComponent implements OnInit {
  items: any[] = [];
  stats: any = null;
  isLoading = true;

  get isInstructor() {
    return this.auth.isInstructor();
  }

  constructor(public auth: AuthService, private courseService: CourseService) {
    // Reactive refresh when auth state changes (e.g. after refresh/login)
    effect(() => {
        if (this.auth.isAuthenticated()) {
            this.loadData();
        }
    });
  }

  ngOnInit() {
    if (this.auth.isAuthenticated()) {
        this.loadData();
    }
  }

  loadData() {
    this.isLoading = true;
    if (this.isInstructor) {
      this.courseService.getMyCourses().subscribe({
        next: (res: any) => {
          this.items = res.courses;
          this.loadStats();
        },
        error: () => this.isLoading = false
      });
    } else {
      this.courseService.getMyEnrollments().subscribe({
        next: (res: any) => {
          this.items = res.enrollments;
          this.isLoading = false;
        },
        error: () => this.isLoading = false
      });
    }
  }

  loadStats() {
       this.courseService.getInstructorStats().subscribe({
            next: (res: any) => {
                 this.stats = res.stats;
                 this.isLoading = false;
            },
            error: () => this.isLoading = false
       });
  }
}
