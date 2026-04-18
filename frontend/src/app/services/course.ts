import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private apiUrl = 'http://localhost:5000/api/v1';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private get headers() {
    return { Authorization: `Bearer ${this.auth.token()}` };
  }

  // ==== Courses ====
  getCourses(params?: any) {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(k => {
        if(params[k]) httpParams = httpParams.set(k, params[k]);
      });
    }
    return this.http.get(`${this.apiUrl}/courses`, { params: httpParams });
  }

  getCourse(id: string) {
    let options = {};
    if (this.auth.token()) {
      options = { headers: this.headers }; // to check enrollment status
    }
    return this.http.get(`${this.apiUrl}/courses/${id}`, options);
  }

  getMyCourses() {
    return this.http.get(`${this.apiUrl}/courses/instructor/my-courses`, { headers: this.headers });
  }

  createCourse(courseData: any) {
    return this.http.post(`${this.apiUrl}/courses`, courseData, { headers: this.headers });
  }

  // ==== Enrollments ====
  enroll(courseId: string) {
    return this.http.post(`${this.apiUrl}/courses/${courseId}/enroll`, {}, { headers: this.headers });
  }

  rateCourse(courseId: string, rating: number, review: string) {
    return this.http.post(`${this.apiUrl}/courses/${courseId}/rate`, { rating, review }, { headers: this.headers });
  }

  getMyEnrollments() {
    return this.http.get(`${this.apiUrl}/enrollments/my`, { headers: this.headers });
  }

  // ==== Lessons & Progress ====
  getCourseLessons(courseId: string) {
    let options = {};
    if (this.auth.token()) {
      options = { headers: this.headers };
    }
    return this.http.get(`${this.apiUrl}/lessons/course/${courseId}`, options);
  }

  getLesson(lessonId: string) {
    return this.http.get(`${this.apiUrl}/lessons/${lessonId}`, { headers: this.headers });
  }

  markLessonComplete(lessonId: string) {
    return this.http.post(`${this.apiUrl}/lessons/${lessonId}/complete`, {}, { headers: this.headers });
  }

  createLesson(courseId: string, lessonData: any) {
    return this.http.post(`${this.apiUrl}/lessons/course/${courseId}`, lessonData, { headers: this.headers });
  }

  toggleLessonProgress(courseId: string, lessonId: string) {
    return this.http.post(`${this.apiUrl}/courses/${courseId}/lessons/${lessonId}/toggle-complete`, {}, { headers: this.headers });
  }

  // ==== Comments ====
  getLessonComments(lessonId: string, page: number = 1) {
    return this.http.get(`${this.apiUrl}/comments/lesson/${lessonId}?page=${page}`, { headers: this.headers });
  }

  postComment(lessonId: string, content: string, parentComment?: string) {
    return this.http.post(`${this.apiUrl}/comments/lesson/${lessonId}`, { content, parentComment }, { headers: this.headers });
  }

  toggleCommentLike(commentId: string) {
    return this.http.post(`${this.apiUrl}/comments/${commentId}/like`, {}, { headers: this.headers });
  }

  // ==== Stats ====
  getInstructorStats() {
    return this.http.get(`${this.apiUrl}/courses/instructor/stats`, { headers: this.headers });
  }
}
