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
          <h1 class="text-3xl font-bold">Dashboard</h1>
          <p class="text-muted">Welcome back, {{ auth.currentUser()?.name }}</p>
        </div>
        
        <a *ngIf="isInstructor" routerLink="/courses/new" class="btn btn-primary">
          Create New Course
        </a>
      </div>

      <div *ngIf="isLoading" class="text-center py-12">
        <div class="spinner"></div>
      </div>

      <ng-container *ngIf="!isLoading">
        
        <!-- Student Dashboard -->
        <div *ngIf="!isInstructor">
          <h2 class="text-2xl mb-6">My Learning Journey</h2>
          
          <div *ngIf="items.length === 0" class="card text-center py-12 text-muted">
            <h3 class="text-xl mb-4 text-text">You haven't enrolled in any courses yet.</h3>
            <a routerLink="/courses" class="btn btn-primary">Explore Courses</a>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="card p-0 overflow-hidden flex flex-col" *ngFor="let item of items">
              <div class="p-6 flex-1 flex flex-col">
                <span class="badge mb-4 w-max" [ngClass]="{'badge-success': item.status === 'completed'}">
                  {{ item.status | titlecase }}
                </span>
                <h3 class="text-xl mb-2 flex-1">{{ item.course.title }}</h3>
                
                <div class="progress-bar-container mb-4">
                  <div class="flex justify-between text-xs text-muted mb-1">
                    <span>Progress</span>
                    <span>{{ item.progressPercentage }}%</span>
                  </div>
                  <div class="progress-bg">
                    <div class="progress-fill" [style.width]="item.progressPercentage + '%'"></div>
                  </div>
                </div>
                
                <a [routerLink]="['/courses', item.course._id]" class="btn btn-outline w-full text-center mt-auto">
                  {{ item.progressPercentage === 100 ? 'Review Course' : 'Continue Learning' }}
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- Instructor Dashboard -->
        <div *ngIf="isInstructor">
          <h2 class="text-2xl mb-6">My Courses</h2>

          <div *ngIf="items.length === 0" class="card text-center py-12 text-muted">
            You haven't created any courses yet.
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="card" *ngFor="let item of items">
              <div class="flex justify-between align-center mb-4">
                <span class="badge" [ngClass]="item.isPublished ? 'badge-success' : 'badge-draft'">
                  {{ item.isPublished ? 'Published' : 'Draft' }}
                </span>
                <span class="font-bold text-primary">\${{ item.price }}</span>
              </div>
              <h3 class="text-xl mb-4">{{ item.title }}</h3>
              
              <div class="grid grid-cols-2 gap-4 border-t pt-4 mt-4">
                <div>
                  <div class="text-sm text-muted">Students</div>
                  <div class="font-bold text-lg">{{ item.enrollmentCount }}</div>
                </div>
                <div>
                  <div class="text-sm text-muted">Rating</div>
                  <div class="font-bold text-lg">⭐ {{ item.ratingsAverage }}</div>
                </div>
              </div>
              
              <div class="flex gap-2 mt-6">
                <!-- Additional features like Edit Course can be added here -->
                <a [routerLink]="['/courses', item._id]" class="btn btn-outline w-full text-center w-full">View</a>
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
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mt-4 { margin-top: 1rem; }
    .mt-6 { margin-top: 1.5rem; }
    .mt-auto { margin-top: auto; }
    .p-0 { padding: 0; }
    .p-6 { padding: 1.5rem; }
    .pt-4 { padding-top: 1rem; }
    .w-full { width: 100%; display: block; }
    .w-max { width: max-content; }
    .flex-1 { flex: 1; }
    .border-t { border-top: 1px solid var(--border); }
    
    .text-3xl { font-size: 1.875rem; }
    .text-2xl { font-size: 1.5rem; font-weight: 600; }
    .text-xl { font-size: 1.25rem; font-weight: 600; line-height: 1.3; }
    .text-lg { font-size: 1.125rem; }
    .text-xs { font-size: 0.75rem; }
    .text-text { color: var(--text); }
    
    .badge { padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .badge-success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .badge-draft { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    
    .progress-bg { height: 8px; background: var(--surface-hover); border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--secondary)); }
    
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
  isLoading = true;

  get isInstructor() {
    return this.auth.isInstructor();
  }

  constructor(public auth: AuthService, private courseService: CourseService) {}

  ngOnInit() {
    if (this.isInstructor) {
      this.courseService.getMyCourses().subscribe({
        next: (res: any) => {
          this.items = res.courses;
          this.isLoading = false;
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
}
