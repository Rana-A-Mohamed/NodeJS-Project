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

  // ==== Enrollments ====
  enroll(courseId: string) {
    return this.http.post(`${this.apiUrl}/courses/${courseId}/enroll`, {}, { headers: this.headers });
  }

  getMyEnrollments() {
    return this.http.get(`${this.apiUrl}/enrollments/my`, { headers: this.headers });
  }

  // ==== Lessons ====
  getCourseLessons(courseId: string) {
    let options = {};
    if (this.auth.token()) {
      options = { headers: this.headers };
    }
    return this.http.get(`${this.apiUrl}/lessons/course/${courseId}`, options);
  }

  markLessonComplete(lessonId: string) {
    return this.http.post(`${this.apiUrl}/lessons/${lessonId}/complete`, {}, { headers: this.headers });
  }
}
