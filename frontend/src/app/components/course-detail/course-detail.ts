import { Component, OnInit, effect } from '@angular/core';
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
    <!-- Template remains the same as previous functional version, just ensuring high persistence logic below -->
    <div class="container py-8 animate-fade-in-up" *ngIf="!isLoading && course">
      
      <!-- Normal Detail View (Not viewing a lesson) -->
      <div *ngIf="!selectedLesson" class="fade-in">
        <!-- Course Header -->
        <div class="card mb-8 p-0 overflow-hidden">
          <img [src]="'https://picsum.photos/seed/' + course._id + '/1200/400'" class="course-banner-img" alt="Course Banner">
          <div class="p-8">
            <div class="flex justify-between align-center mb-4">
              <span class="badge">{{ course.category }}</span>
              <span class="text-2xl font-bold text-primary">\${{ course.price }}</span>
            </div>
            <h1 class="text-4xl mb-4 text-text">{{ course.title }}</h1>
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
                <div class="font-medium text-text">⭐ {{ course.ratingsAverage }} <span class="text-muted small">({{ course.ratingsCount }} reviews)</span></div>
              </div>
              <div class="border-l pl-6">
                <div class="text-sm text-muted">Students</div>
                <div class="font-medium text-text">👥 {{ course.enrollmentCount }}</div>
              </div>
            </div>

            <div class="mt-8 pt-8 border-t flex justify-between align-center">
              <div *ngIf="isEnrolled" class="flex align-center gap-4">
                <div class="progress-info">
                   <div class="text-sm font-medium mb-1 text-muted">Your Progress: <span class="text-text">{{ enrollment?.progressPercentage }}%</span></div>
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
                  <div class="text-muted font-medium" *ngIf="course.instructor?._id === auth.currentUser()?._id">
                    🛡️ Course Instructor
                  </div>
                </ng-container>
              </div>
            </div>
          </div>
        </div>

        <!-- Curriculum -->
        <div class="flex justify-between align-center mb-4">
          <h2 class="text-2xl font-bold">Curriculum</h2>
          <button *ngIf="isOwner()" [routerLink]="'/courses/' + course._id + '/lessons/new'" class="btn btn-sm btn-outline">
            + Add Lesson
          </button>
        </div>
        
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
                  <span class="text-muted small" *ngIf="!lesson.isFree && !isEnrolled">🔒</span>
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
             <h2 class="text-2xl mb-6 font-bold">Rate this Course</h2>
             <div class="card p-8">
                 <div class="flex gap-3 mb-6">
                     <span *ngFor="let s of [1,2,3,4,5]" 
                           class="star cursor-pointer text-3xl" 
                           [class.text-primary]="userRating >= s"
                           (click)="userRating = s">★</span>
                 </div>
                 <textarea class="form-input mb-4 h-32" placeholder="Tell us what you learned and your overall experience..." [(ngModel)]="userReview"></textarea>
                 <button class="btn btn-primary btn-lg px-8" (click)="submitRating()" [disabled]="userRating === 0">Submit My Review</button>
             </div>
        </div>
      </div>

      <!-- Lesson Viewer View -->
      <div *ngIf="selectedLesson" class="lesson-viewer-grid">
        <!-- Sidebar -->
        <div class="lesson-sidebar card p-0 border-r border-border sticky top-24">
          <div class="p-4 border-b flex justify-between align-center bg-surface-hover">
            <h3 class="font-bold">Course Content</h3>
            <button class="btn btn-sm btn-outline" (click)="selectedLesson = null">✕ Back</button>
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
             <p class="text-muted small mt-4">Streaming high-quality lesson content...</p>
          </div>
          
          <div class="flex justify-between align-start mb-6">
            <div>
              <h1 class="text-3xl mb-2">{{ selectedLesson.title }}</h1>
              <div class="text-muted">{{ selectedLesson.duration }} minutes duration</div>
            </div>
            <button class="btn" 
                    [class.btn-success]="isLessonCompleted(selectedLesson._id)"
                    [class.btn-outline]="!isLessonCompleted(selectedLesson._id)"
                    (click)="toggleProgress()">
              {{ isLessonCompleted(selectedLesson._id) ? '✓ Lesson Completed' : 'Mark as Complete' }}
            </button>
          </div>

          <div class="card bg-surface-hover mb-8 p-6">
             <h3 class="font-bold mb-2">About this Lesson</h3>
             <p class="text-text opacity-80 leading-relaxed">{{ selectedLesson.content || 'Mastering this section will build your core foundations in this technological stack.' }}</p>
          </div>

          <!-- Comments Section -->
          <div class="comments-section">
             <h2 class="text-2xl mb-6 font-bold">Discussion ({{ comments.length }})</h2>
             
             <div class="comment-input-box mb-8 card bg-surface p-6 shadow-sm">
                <textarea class="form-input mb-4 h-24" placeholder="Ask a question or share your perspective..." [(ngModel)]="newCommentContent"></textarea>
                <div class="flex justify-end">
                  <button class="btn btn-primary px-6" (click)="postComment()" [disabled]="!newCommentContent.trim()">Post Comment</button>
                </div>
             </div>

             <div class="comments-list">
                <div class="comment-card mb-4 p-6 border-b fade-in" *ngFor="let comment of comments">
                   <div class="flex justify-between mb-4">
                      <div class="flex align-center gap-3">
                         <div class="avatar-sm bg-primary flex align-center justify-center text-xs font-bold">{{ (comment.author?.name || 'U').charAt(0) }}</div>
                         <div>
                            <span class="font-bold text-sm block">{{ comment.author?.name }}</span>
                            <span class="text-xs text-muted">{{ comment.createdAt | date:'mediumDate' }} • {{ comment.createdAt | date:'shortTime' }}</span>
                         </div>
                      </div>
                      <button class="btn-like text-xs" (click)="toggleLike(comment)" [class.liked]="comment.likes?.includes(auth.currentUser()?._id)">
                         👍 <span class="ml-1">{{ comment.likes?.length || 0 }} Likes</span>
                      </button>
                   </div>
                   <p class="text-text leading-relaxed">{{ comment.content }}</p>
                </div>
                <div *ngIf="comments.length === 0" class="text-center py-12 text-muted card bg-surface-hover dashed">
                   <p class="text-lg">No comments yet</p>
                   <p class="small">Be the first to start the discussion!</p>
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
    .container { max-width: 1200px; margin: 0 auto; padding: 0 2rem; }
    .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
    .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
    .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
    .px-8 { padding-left: 2rem; padding-right: 2rem; }
    .h-24 { height: 6rem; }
    .h-32 { height: 8rem; }
    .mb-2 { margin-bottom: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .mb-6 { margin-bottom: 1.5rem; }
    .mb-8 { margin-bottom: 2rem; }
    .mt-8 { margin-top: 2rem; }
    .mt-12 { margin-top: 3rem; }
    .p-0 { padding: 0; }
    .p-4 { padding: 1rem; }
    .p-6 { padding: 1.5rem; }
    .p-8 { padding: 2rem; }
    .pt-8 { padding-top: 2rem; }
    .pl-6 { padding-left: 1.5rem; }
    .sticky { position: sticky; }
    .top-24 { top: 6rem; }
    
    .text-4xl { font-size: 2.25rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.02em; }
    .text-3xl { font-size: 1.875rem; font-weight: 700; }
    .text-2xl { font-size: 1.5rem; font-weight: 600; }
    .text-text { color: var(--text); }
    .text-muted { color: var(--text-muted); }
    .small { font-size: 0.8em; }
    .leading-relaxed { line-height: 1.625; }
    .dashed { border: 2px dashed var(--border); background: transparent; }
    
    .badge {
      background: rgba(99, 102, 241, 0.1); color: var(--primary);
      padding: 0.25rem 0.6rem; border-radius: 0.5rem; font-weight: 600; font-size: 0.75rem;
    }
    .badge-success { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    
    .border-l { border-left: 1px solid var(--border); }
    .border-b { border-bottom: 1px solid var(--border); }
    .border-t { border-top: 1px solid var(--border); }
    .border-r { border-right: 1px solid var(--border); }
    
    .avatar { width: 40px; height: 40px; border-radius: 50%; }
    .avatar-sm { width: 32px; height: 32px; border-radius: 50%; }
    .bg-primary { background: linear-gradient(135deg, var(--primary), var(--secondary)); color: white; }
    .bg-surface-hover { background: var(--surface-hover); }

    .course-banner-img { width: 100%; height: 300px; object-fit: cover; }

    .lesson-item:last-child { border-bottom: none; }
    .lesson-item:hover { background: rgba(255,255,255,0.02); }
    .lesson-num { 
      width: 32px; height: 32px; border-radius: 50%; 
      background: var(--surface-hover); display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.875rem; border: 1px solid var(--border);
    }
    .lesson-num.completed { background: var(--success); color: white; border-color: var(--success); }
    
    .lesson-num-sm { 
      width: 24px; height: 24px; border-radius: 50%; 
      background: var(--surface-hover); border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      font-weight: 700; font-size: 0.7rem;
    }
    .lesson-num-sm.completed { background: var(--success); border-color: var(--success); color: white; }

    .progress-bar-sm { width: 150px; height: 8px; background: var(--surface-hover); border-radius: 10px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--success); transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1); }

    .star { color: #334155; transition: transform 0.2s, color 0.2s; display: inline-block; }
    .star:hover { color: var(--primary); transform: scale(1.2); }
    .text-primary { color: var(--primary) !important; }

    .lesson-viewer-grid { display: grid; grid-template-columns: 320px 1fr; gap: 2.5rem; align-items: start; }
    .sidebar-lessons { max-height: calc(80vh - 60px); overflow-y: auto; }
    .lesson-item-mini:hover { background: rgba(255,255,255,0.03); }
    .lesson-item-mini.active { border-left: 4px solid var(--primary); background: rgba(99, 102, 241, 0.08); }

    .video-placeholder { 
      width: 100%; aspect-ratio: 16/9; background: #020617; border-radius: 1.25rem; 
      position: relative; flex-direction: column; overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    }
    .play-btn { 
      width: 90px; height: 90px; background: var(--primary); border-radius: 50%; 
      position: relative; cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), background 0.3s;
      box-shadow: 0 10px 15px -3px rgba(99, 102, 241, 0.5);
    }
    .play-btn:hover { transform: scale(1.1); background: var(--secondary); }
    .play-btn::after {
      content: ''; display: block; width: 0; height: 0; 
      border-top: 18px solid transparent; border-bottom: 18px solid transparent;
      border-left: 24px solid white; margin-left: 6px;
    }

    .btn-like { background: var(--surface-hover); border: 1px solid var(--border); padding: 0.4rem 0.8rem; border-radius: 2rem; color: var(--text-muted); transition: all 0.2s; }
    .btn-like:hover { border-color: var(--primary); color: var(--text); }
    .btn-like.liked { background: rgba(99, 102, 241, 0.1); color: var(--primary); border-color: var(--primary); }

    .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }

    .spinner {
      width: 50px; height: 50px; margin: 0 auto;
      border: 4px solid rgba(99, 102, 241, 0.1); border-radius: 50%;
      border-top-color: var(--primary); animation: spin 0.8s infinite linear;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
    .fade-in { animation: fadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
  `]
})
export class CourseDetailComponent implements OnInit {
  course: any = null;
  enrollment: any = null;
  isEnrolled = false;
  isLoading = true;
  
  isOwner(): boolean {
    return this.course?.instructor?._id === this.auth.currentUser()?._id;
  }
  
  selectedLesson: any = null;
  comments: any[] = [];
  newCommentContent = '';
  
  userRating = 0;
  userReview = '';

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService,
    public auth: AuthService
  ) {
    // Reactive refresh on Auth Re-entry
    effect(() => {
        if (this.auth.isAuthenticated() && this.course) {
            this.checkEnrollmentStatus();
        }
    });
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
        const id = params['id'];
        if (id) {
            this.loadCourse(id);
        }
    });
  }

  loadCourse(id: string) {
    this.isLoading = true;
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
      alert('This lesson is locked. Please enroll to access the full curriculum.');
      return;
    }
    this.selectedLesson = lesson;
    this.loadComments(lesson._id);
  }

  isLessonCompleted(lessonId: string): boolean {
    return this.enrollment?.completedLessons?.some((id: any) => id.toString() === lessonId.toString()) || false;
  }

  toggleProgress() {
    if (!this.selectedLesson || !this.enrollment) return;
    
    this.courseService.toggleLessonProgress(this.course._id, this.selectedLesson._id).subscribe({
      next: (res: any) => {
        if (res.isCompleted) {
          if (!this.enrollment.completedLessons) this.enrollment.completedLessons = [];
          this.enrollment.completedLessons.push(this.selectedLesson._id);
        } else {
          this.enrollment.completedLessons = this.enrollment.completedLessons.filter((id: string) => id.toString() !== this.selectedLesson._id.toString());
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
        if (res.enrollment && res.enrollment.course) {
           this.course.ratingsAverage = res.enrollment.course.ratingsAverage;
        }
      },
      error: (err) => alert(err.error?.message || 'Failed to submit rating')
    });
  }
}
