import { Component, OnInit } from '@angular/core';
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
      <div class="flex justify-between align-center mb-8">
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
           <div class="stat-card card">
                <div class="text-muted text-xs uppercase font-bold mb-1">Total Students</div>
                <div class="text-3xl font-bold text-primary">{{ stats.totalStudents }}</div>
           </div>
           <div class="stat-card card">
                <div class="text-muted text-xs uppercase font-bold mb-1">Avg Rating</div>
                <div class="text-3xl font-bold text-secondary">⭐ {{ stats.avgRating | number:'1.1-1' }}</div>
           </div>
           <div class="stat-card card">
                <div class="text-muted text-xs uppercase font-bold mb-1">Active Courses</div>
                <div class="text-3xl font-bold text-success">{{ stats.publishedCourses }}</div>
           </div>
           <div class="stat-card card">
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
               <h2 class="text-2xl font-bold">My Learning Journey</h2>
               <span class="text-muted text-sm">{{ items.length }} Courses Enrolled</span>
          </div>
          
          <div *ngIf="items.length === 0" class="card text-center py-12 text-muted">
            <h3 class="text-xl mb-4 text-text">You haven't enrolled in any courses yet.</h3>
            <p class="mb-6">Start your learning journey by exploring our premium world-class courses.</p>
            <a routerLink="/courses" class="btn btn-primary">Explore Courses</a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="card p-0 overflow-hidden flex flex-col hover-lift" *ngFor="let item of items">
              <img [src]="'https://picsum.photos/seed/' + item.course._id + '/400/200'" class="course-thumb" alt="Course Thumbnail">
              <div class="p-6 flex-1 flex flex-col">
                <div class="flex justify-between mb-4">
                    <span class="badge text-xs" [ngClass]="{'badge-success': item.status === 'completed'}">
                      {{ item.status | titlecase }}
                    </span>
                    <span class="text-xs text-muted">Enrolled {{ item.createdAt | date }}</span>
                </div>
                <h3 class="text-xl font-bold mb-4 flex-1">{{ item.course.title }}</h3>
                
                <div class="progress-bar-container mb-6">
                  <div class="flex justify-between text-xs text-muted mb-2">
                    <span>Course Progress</span>
                    <span class="font-bold text-text">{{ item.progressPercentage }}%</span>
                  </div>
                  <div class="progress-bg">
                    <div class="progress-fill" [style.width]="item.progressPercentage + '%'"></div>
                  </div>
                </div>
                
                <a [routerLink]="['/courses', item.course._id]" class="btn btn-primary w-full text-center mt-auto">
                   {{ item.progressPercentage === 100 ? 'Review Course' : 'Continue Learning' }}
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Instructor Dashboard -->
        <div *ngIf="isInstructor">
          <div class="flex justify-between align-center mb-6">
               <h2 class="text-2xl font-bold">Manage My Courses</h2>
               <span class="text-muted text-sm">{{ items.length }} Courses Created</span>
          </div>

          <div *ngIf="items.length === 0" class="card text-center py-12 text-muted">
            <p class="mb-6">You haven't created any courses yet. Share your knowledge with the world!</p>
            <a routerLink="/courses/new" class="btn btn-primary">Create Your First Course</a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="card p-0 overflow-hidden flex flex-col" *ngFor="let item of items">
              <div class="p-6 flex-1 flex flex-col">
                <div class="flex justify-between align-center mb-4">
                  <span class="badge text-xs" [ngClass]="item.isPublished ? 'badge-success' : 'badge-draft'">
                    {{ item.isPublished ? 'Published' : 'Draft' }}
                  </span>
                  <span class="font-bold text-primary">\${{ item.price }}</span>
                </div>
                <h3 class="text-xl font-bold mb-4">{{ item.title }}</h3>
                
                <div class="grid grid-cols-2 gap-4 border-t pt-4 mt-auto">
                  <div class="text-center">
                    <div class="text-xs text-muted uppercase font-bold">Students</div>
                    <div class="font-bold text-lg text-text">{{ item.enrollmentCount }}</div>
                  </div>
                  <div class="text-center border-l">
                    <div class="text-xs text-muted uppercase font-bold">Rating</div>
                    <div class="font-bold text-lg text-text">⭐ {{ item.ratingsAverage }}</div>
                  </div>
                </div>
                
                <div class="flex gap-2 mt-6">
                  <a [routerLink]="['/courses', item._id]" class="btn btn-outline flex-1 text-center">Manage</a>
                  <button class="btn btn-outline" title="Edit Settings">⚙️</button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </ng-container>
    </div>
  `,
  styles: [`
    .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .mb-1 { margin-bottom: 0.25rem; }
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mb-12 { margin-bottom: 3rem; }
    .mt-auto { margin-top: auto; }
    .p-0 { padding: 0; }
    .p-6 { padding: 1.5rem; }
    .pt-4 { padding-top: 1rem; }
    .pl-4 { padding-left: 1rem; }
    .w-full { width: 100%; display: block; }
    .flex-1 { flex: 1; }
    .border-t { border-top: 1px solid var(--border); }
    .border-l { border-left: 1px solid var(--border); }
    
    .text-3xl { font-size: 1.875rem; }
    .text-2xl { font-size: 1.5rem; font-weight: 700; }
    .text-xl { font-size: 1.25rem; font-weight: 700; line-height: 1.3; }
    .text-lg { font-size: 1.125rem; }
    .text-text { color: var(--text); }
    .text-xs { font-size: 0.75rem; }
    
    .badge { padding: 0.25rem 0.5rem; border-radius: 0.4rem; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
    .badge-success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .badge-draft { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    
    .stat-card { background: rgba(30, 41, 59, 0.4); border: 1px solid var(--border); transition: transform 0.3s; }
    .stat-card:hover { transform: translateY(-5px); border-color: var(--primary); }

    .progress-bg { height: 8px; background: var(--surface-hover); border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--success), #10b981); transition: width 0.5s ease-out; }

    .course-thumb { height: 160px; width: 100%; object-fit: cover; display: block; background: #1e293b; }
    .hover-lift { transition: transform 0.3s, box-shadow 0.3s; }
    .hover-lift:hover { transform: translateY(-8px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3); }
    
    .spinner {
      width: 40px; height: 40px; margin: 0 auto;
      border: 3px solid rgba(99,102,241,0.3); border-radius: 50%;
      border-top-color: var(--primary); animation: spin 1s infinite linear;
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

  constructor(public auth: AuthService, private courseService: CourseService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    if (this.isInstructor) {
      // Load Instructor Courses & Stats
      this.courseService.getMyCourses().subscribe({
        next: (res: any) => {
          this.items = res.courses;
          this.loadStats();
        },
        error: () => this.isLoading = false
      });
    } else {
      // Load Student Enrollments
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
