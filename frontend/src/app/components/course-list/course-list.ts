import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container py-8 animate-fade-in-up">
      <div class="flex justify-between align-center mb-8">
        <h1 class="text-3xl font-bold">Explore Courses</h1>
        
        <div class="search-box flex gap-4">
          <input type="text" class="form-input" placeholder="Search courses..." [(ngModel)]="searchQuery" (keyup.enter)="loadCourses()">
          <button class="btn btn-primary" (click)="loadCourses()">Search</button>
        </div>
      </div>

      <div *ngIf="isLoading" class="text-center py-12">
        <div class="spinner"></div>
      </div>

      <div *ngIf="!isLoading && courses.length === 0" class="text-center py-12 card text-muted">
        No courses found matching your criteria.
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" *ngIf="!isLoading">
        <div class="card p-0 overflow-hidden flex flex-col course-card" *ngFor="let course of courses">
          <img [src]="'https://picsum.photos/seed/' + course._id + '/400/220'" class="course-img" alt="Course Thumbnail">
          <div class="p-6 flex-1 flex flex-col">
            <div class="flex justify-between align-center mb-2">
              <span class="badge text-xs">{{ course.category }}</span>
              <span class="text-primary font-bold">\${{ course.price }}</span>
            </div>
            <h3 class="text-xl mb-2">{{ course.title }}</h3>
            <p class="text-muted text-sm mb-4 flex-1 line-clamp-2">{{ course.description }}</p>
            
            <div class="flex justify-between align-center border-t py-4 text-sm text-muted">
              <div class="flex align-center gap-1">
                ⭐ <span class="text-text font-medium">{{ course.ratingsAverage }}</span>
                <span>({{ course.ratingsCount }})</span>
              </div>
              <div>📖 {{ course.lessonsCount }} lessons</div>
            </div>

            <a [routerLink]="['/courses', course._id]" class="btn btn-outline w-full mt-4">View Details</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .p-0 { padding: 0; }
    .p-6 { padding: 1.5rem; }
    .mb-2 { margin-bottom: 0.5rem; }
    .text-3xl { font-size: 1.875rem; }
    .text-xl { font-size: 1.25rem; font-weight: 600; line-height: 1.3; }
    .text-xs { font-size: 0.75rem; }
    .flex-1 { flex: 1; }
    .w-full { width: 100%; }
    .overflow-hidden { overflow: hidden; }
    .border-t { border-top: 1px solid var(--border); margin-top: auto; }
    .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
    .badge {
      background: rgba(99, 102, 241, 0.1);
      color: var(--primary);
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      font-weight: 500;
    }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;  
      overflow: hidden;
    }
    .course-img {
      height: 180px;
      width: 100%;
      object-fit: cover;
      display: block;
      background: #1e293b;
    }
    .course-card {
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .course-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
    }
    .spinner {
      width: 40px; height: 40px;
      margin: 0 auto;
      border: 3px solid rgba(99,102,241,0.3);
      border-radius: 50%;
      border-top-color: var(--primary);
      animation: spin 1s ease-in-out infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class CourseListComponent implements OnInit {
  courses: any[] = [];
  isLoading = true;
  searchQuery = '';

  constructor(private courseService: CourseService) {}

  ngOnInit() {
    this.loadCourses();
  }

  loadCourses() {
    this.isLoading = true;
    const params = this.searchQuery ? { search: this.searchQuery } : {};
    
    this.courseService.getCourses(params).subscribe({
      next: (res: any) => {
        this.courses = res.courses;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
}
