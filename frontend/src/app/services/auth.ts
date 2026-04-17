import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, tap } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/v1/auth';
  
  // Use Angular Signals for reactive state management
  currentUser = signal<any>(null);
  isAuthenticated = signal<boolean>(false);
  token = signal<string | null>(localStorage.getItem('token'));

  constructor(private http: HttpClient, private router: Router) { 
    if (this.token()) {
      this.getMe().subscribe({
        error: () => this.logout() // invalid token
      });
    }
  }

  register(data: any) {
    return this.http.post(`${this.apiUrl}/register`, data).pipe(
      tap((res: any) => this.handleAuthResponse(res))
    );
  }

  login(credentials: any) {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((res: any) => this.handleAuthResponse(res))
    );
  }

  getMe() {
    return this.http.get(`${this.apiUrl}/me`, {
      headers: { Authorization: `Bearer ${this.token()}` }
    }).pipe(
      tap((res: any) => {
        this.currentUser.set(res.user);
        this.isAuthenticated.set(true);
      }),
      catchError(err => {
        this.logout();
        return throwError(() => err);
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    this.token.set(null);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/']);
  }

  isInstructor() {
    return this.currentUser()?.role === 'instructor';
  }

  private handleAuthResponse(res: any) {
    localStorage.setItem('token', res.token);
    this.token.set(res.token);
    this.currentUser.set(res.user);
    this.isAuthenticated.set(true);
    this.router.navigate(['/dashboard']);
  }
}
