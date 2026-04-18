import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container py-8 animate-fade-in-up" *ngIf="!isLoading && course">
      
      <!-- Normal Detail View (Not viewing a lesson) -->
      <div *ngIf="!selectedLesson" class="fade-in">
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
              <div class="font-medium text-text">⭐ {{ course.ratingsAverage }} <span class="text-muted">({{ course.ratingsCount }} reviews)</span></div>
            </div>
            <div class="border-l pl-6">
              <div class="text-sm text-muted">Students</div>
              <div class="font-medium text-text">👥 {{ course.enrollmentCount }}</div>
            </div>
          </div>

          <div class="mt-8 pt-8 border-t flex justify-between align-center">
            <div *ngIf="isEnrolled" class="flex align-center gap-4">
               <div class="progress-info">
                  <div class="text-sm font-medium mb-1">Your Progress: {{ enrollment?.progressPercentage }}%</div>
                  <div class="progress-bar-sm"><div class="progress-fill" [style.width]="enrollment?.progressPercentage + '%'"></div></div>
               </div>
            </div>
            
            <div class="actions">
              <ng-container *ngIf="!auth.isAuthenticated()">
                <a routerLink="/login" class="btn btn-primary">Login to Enroll</a>
              </ng-container>
              
              <ng-container *ngIf="auth.isAuthenticated()">
                <button class="btn btn-primary" *ngIf="!isEnrolled && auth.currentUser()?.role === 'student'" (click)="enroll()">
                  Enroll Now
                </button>
                <div class="badge-success badge text-lg" *ngIf="isEnrolled">
                  ✅ Enrolled
                </div>
                <div class="text-muted" *ngIf="auth.currentUser()?.role === 'instructor' && course.instructor?._id !== auth.currentUser()?._id">
                  Instructors cannot enroll.
                </div>
                <div class="text-muted font-medium" *ngIf="course.instructor?._id === auth.currentUser()?._id">
                   🛡️ You are the Instructor
                </div>
              </ng-container>
            </div>
          </div>
        </div>

        <!-- Curriculum -->
        <h2 class="text-2xl mb-4">Curriculum</h2>
        
        <div class="alert alert-info mb-4" *ngIf="!isEnrolled">
          Only free lessons are available. Enroll to unlock all content.
        </div>

        <div class="card p-0 overflow-hidden mb-8">
          <div class="lesson-item flex justify-between align-center p-4 border-b cursor-pointer" 
               *ngFor="let lesson of course.lessons"
               (click)="selectLesson(lesson)">
            <div class="flex align-center gap-4">
              <div class="lesson-num" [class.completed]="isLessonCompleted(lesson._id)">
                {{ isLessonCompleted(lesson._id) ? '✓' : lesson.order }}
              </div>
              <div>
                <div class="font-medium flex align-center gap-2">
                  {{ lesson.title }}
                  <span class="badge text-xs" *ngIf="lesson.isFree">Free Preview</span>
                  <span class="text-muted" *ngIf="!lesson.isFree && !isEnrolled">🔒</span>
                </div>
              </div>
            </div>
            <div class="flex align-center gap-4">
              <div class="text-muted text-sm">{{ lesson.duration }} min</div>
              <button class="btn btn-sm btn-outline" *ngIf="lesson.isFree || isEnrolled">Watch</button>
            </div>
          </div>
          <div *ngIf="!course.lessons?.length" class="p-8 text-center text-muted">
            No lessons published yet.
          </div>
        </div>

        <!-- Reviews Section -->
        <div class="mt-12" *ngIf="isEnrolled && auth.currentUser()?.role === 'student'">
             <h2 class="text-2xl mb-6">Rate this Course</h2>
             <div class="card">
                 <div class="flex gap-2 mb-4">
                     <span *ngFor="let s of [1,2,3,4,5]" 
                           class="star cursor-pointer text-2xl" 
                           [class.text-primary]="userRating >= s"
                           (click)="userRating = s">★</span>
                 </div>
                 <textarea class="form-input mb-4" placeholder="Share your experience..." [(ngModel)]="userReview"></textarea>
                 <button class="btn btn-primary" (click)="submitRating()" [disabled]="userRating === 0">Submit Review</button>
             </div>
        </div>
      </div>

      <!-- Lesson Viewer View -->
      <div *ngIf="selectedLesson" class="lesson-viewer-grid">
        <!-- Sidebar -->
        <div class="lesson-sidebar card p-0">
          <div class="p-4 border-b flex justify-between align-center">
            <h3 class="font-bold">Course Content</h3>
            <button class="btn btn-sm" (click)="selectedLesson = null">✕ Close</button>
          </div>
          <div class="sidebar-lessons scrollbar-hide">
            <div class="lesson-item-mini p-4 border-b cursor-pointer" 
                 *ngFor="let lesson of course.lessons"
                 [class.active]="selectedLesson._id === lesson._id"
                 (click)="selectLesson(lesson)">
              <div class="flex align-center gap-3">
                 <div class="lesson-num-sm" [class.completed]="isLessonCompleted(lesson._id)">
                    {{ isLessonCompleted(lesson._id) ? '✓' : lesson.order }}
                 </div>
                 <div class="text-sm font-medium line-clamp-1" [class.text-primary]="selectedLesson._id === lesson._id">{{ lesson.title }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="lesson-main">
          <div class="video-placeholder flex align-center justify-center mb-6">
             <div class="play-btn"></div>
             <p class="text-muted mt-4">Video player streaming content...</p>
          </div>
          
          <div class="flex justify-between align-start mb-6">
            <div>
              <h1 class="text-3xl mb-2">{{ selectedLesson.title }}</h1>
              <div class="text-muted">{{ selectedLesson.duration }} minutes</div>
            </div>
            <button class="btn" 
                    [class.btn-success]="isLessonCompleted(selectedLesson._id)"
                    [class.btn-outline]="!isLessonCompleted(selectedLesson._id)"
                    (click)="toggleProgress()">
              {{ isLessonCompleted(selectedLesson._id) ? 'Completed' : 'Mark as Complete' }}
            </button>
          </div>

          <div class="card bg-surface-hover mb-8">
             <h3 class="font-bold mb-2">Lesson Description</h3>
             <p class="text-muted">{{ selectedLesson.description || 'No description provided for this lesson.' }}</p>
          </div>

          <!-- Comments Section -->
          <div class="comments-section">
             <h2 class="text-2xl mb-6">Discussion ({{ comments.length }})</h2>
             
             <div class="comment-input-box mb-8">
                <textarea class="form-input mb-2" placeholder="Ask a question or share a thought..." [(ngModel)]="newCommentContent"></textarea>
                <button class="btn btn-primary" (click)="postComment()" [disabled]="!newCommentContent.trim()">Post Comment</button>
             </div>

             <div class="comments-list">
                <div class="comment-card mb-4 p-4 border-b" *ngFor="let comment of comments">
                   <div class="flex justify-between mb-2">
                      <div class="flex align-center gap-2">
                         <div class="avatar-sm bg-surface-hover"></div>
                         <div>
                            <span class="font-bold text-sm">{{ comment.author?.name }}</span>
                            <span class="text-xs text-muted ml-2">{{ comment.createdAt | date:'short' }}</span>
                         </div>
                      </div>
                      <button class="text-xs text-primary" (click)="toggleLike(comment)">
                         👍 {{ comment.likes?.length || 0 }}
                      </button>
                   </div>
                   <p class="text-text">{{ comment.content }}</p>
                </div>
                <div *ngIf="comments.length === 0" class="text-center py-8 text-muted">
                   No comments yet. Be the first to start the discussion!
                </div>
             </div>
          </div>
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
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mb-12 { margin-bottom: 3rem; }
    .mt-8 { margin-top: 2rem; }
    .mt-12 { margin-top: 3rem; }
    .p-0 { padding: 0; }
    .p-4 { padding: 1rem; }
    .p-8 { padding: 2rem; }
    .pt-8 { padding-top: 2rem; }
    .pl-6 { padding-left: 1.5rem; }
    .ml-2 { margin-left: 0.5rem; }
    .ml-4 { margin-left: 1rem; }
    
    .text-4xl { font-size: 2.25rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.02em; }
    .text-3xl { font-size: 1.875rem; font-weight: 700; }
    .text-2xl { font-size: 1.5rem; font-weight: 600; }
    .text-lg { font-size: 1.125rem; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .max-w-3xl { max-width: 48rem; }
    
    .badge {
      background: rgba(99, 102, 241, 0.1); color: var(--primary);
      padding: 0.25rem 0.5rem; border-radius: 0.4rem; font-weight: 500;
    }
    .badge-success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    
    .border-l { border-left: 1px solid var(--border); }
    .border-b { border-bottom: 1px solid var(--border); }
    .border-t { border-top: 1px solid var(--border); }
    
    .avatar { width: 40px; height: 40px; border-radius: 50%; }
    .avatar-sm { width: 32px; height: 32px; border-radius: 50%; }
    .bg-primary { background: var(--primary); }
    .bg-surface-hover { background: var(--surface-hover); }

    .lesson-item:last-child { border-bottom: none; }
    .lesson-item:hover { background: rgba(255,255,255,0.02); }
    .lesson-num { 
      width: 32px; height: 32px; border-radius: 50%; 
      background: var(--surface-hover); display: flex; align-items: center; justify-content: center;
      font-weight: 600; font-size: 0.875rem;
    }
    .lesson-num.completed { background: var(--success); color: white; }
    .lesson-num-sm { 
      width: 24px; height: 24px; border-radius: 50%; 
      background: var(--surface-hover); border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      font-weight: 600; font-size: 0.7rem;
    }
    .lesson-num-sm.completed { background: var(--success); border-color: var(--success); color: white; }

    .progress-bar-sm { width: 150px; height: 6px; background: var(--surface-hover); border-radius: 10px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--success); transition: width 0.3s ease; }

    .star { color: #334155; transition: color 0.2s; }
    .star:hover { color: var(--primary); }

    .lesson-viewer-grid { display: grid; grid-template-columns: 300px 1fr; gap: 2rem; align-items: start; }
    .sidebar-lessons { max-height: 80vh; overflow-y: auto; }
    .lesson-item-mini:hover { background: rgba(255,255,255,0.02); }
    .lesson-item-mini.active { border-left: 3px solid var(--primary); background: rgba(99, 102, 241, 0.05); }

    .video-placeholder { width: 100%; aspect-ratio: 16/9; background: #0f172a; border-radius: 1rem; position: relative; flex-direction: column; }
    .play-btn { 
      width: 80px; height: 80px; background: var(--primary); border-radius: 50%; 
      position: relative; cursor: pointer; display: flex; align-items: center; justify-content: center;
    }
    .play-btn::after {
      content: ''; display: block; width: 0; height: 0; 
      border-top: 15px solid transparent; border-bottom: 15px solid transparent;
      border-left: 20px solid white; margin-left: 5px;
    }

    .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }

    .spinner {
      width: 40px; height: 40px; margin: 0 auto;
      border: 3px solid rgba(99,102,241,0.3); border-radius: 50%;
      border-top-color: var(--primary); animation: spin 1s infinite linear;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .fade-in { animation: fadeIn 0.4s ease-out forwards; }
  `]
})
export class CourseDetailComponent implements OnInit {
  course: any = null;
  enrollment: any = null;
  isEnrolled = false;
  isLoading = true;
  
  selectedLesson: any = null;
  comments: any[] = [];
  newCommentContent = '';
  
  userRating = 0;
  userReview = '';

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
        if (this.isEnrolled) {
          this.checkEnrollmentStatus();
        }
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  checkEnrollmentStatus() {
    this.courseService.getMyEnrollments().subscribe({
      next: (res: any) => {
        this.enrollment = res.enrollments.find((e: any) => e.course._id === this.course._id);
        if (this.enrollment) {
           this.userRating = this.enrollment.rating || 0;
           this.userReview = this.enrollment.review || '';
        }
      }
    });
  }

  enroll() {
    if (!this.course) return;
    this.courseService.enroll(this.course._id).subscribe({
      next: () => {
        this.isEnrolled = true;
        this.checkEnrollmentStatus();
      },
      error: (err) => alert(err.error?.message || 'Enrollment failed')
    });
  }

  selectLesson(lesson: any) {
    if (!lesson.isFree && !this.isEnrolled) {
      alert('This lesson is locked. Please enroll to access it.');
      return;
    }
    this.selectedLesson = lesson;
    this.loadComments(lesson._id);
  }

  isLessonCompleted(lessonId: string): boolean {
    return this.enrollment?.completedLessons?.includes(lessonId) || false;
  }

  toggleProgress() {
    if (!this.selectedLesson || !this.enrollment) return;
    
    this.courseService.toggleLessonProgress(this.course._id, this.selectedLesson._id).subscribe({
      next: (res: any) => {
        if (res.isCompleted) {
          this.enrollment.completedLessons.push(this.selectedLesson._id);
        } else {
          this.enrollment.completedLessons = this.enrollment.completedLessons.filter((id: string) => id !== this.selectedLesson._id);
        }
        this.enrollment.progressPercentage = res.progressPercentage;
      }
    });
  }

  loadComments(lessonId: string) {
    this.courseService.getLessonComments(lessonId).subscribe({
      next: (res: any) => {
        this.comments = res.comments;
      }
    });
  }

  postComment() {
    if (!this.selectedLesson || !this.newCommentContent.trim()) return;
    
    this.courseService.postComment(this.selectedLesson._id, this.newCommentContent).subscribe({
      next: (res: any) => {
        this.comments.unshift(res.comment);
        this.newCommentContent = '';
      }
    });
  }

  toggleLike(comment: any) {
    this.courseService.toggleCommentLike(comment._id).subscribe({
      next: (res: any) => {
        const liked = comment.likes.includes(this.auth.currentUser()?._id);
        if (liked) {
          comment.likes = comment.likes.filter((id: string) => id !== this.auth.currentUser()?._id);
        } else {
          comment.likes.push(this.auth.currentUser()?._id);
        }
      }
    });
  }

  submitRating() {
    if (this.userRating === 0 || !this.course) return;
    this.courseService.rateCourse(this.course._id, this.userRating, this.userReview).subscribe({
      next: (res: any) => {
        alert('Thank you for your review!');
        this.course.ratingsAverage = res.enrollment.course.ratingsAverage; // Re-fetch or update local
      },
      error: (err) => alert(err.error?.message || 'Failed to submit rating')
    });
  }
}
