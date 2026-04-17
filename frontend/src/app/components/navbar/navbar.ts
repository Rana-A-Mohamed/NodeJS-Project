import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar bg-surface">
      <div class="container flex justify-between align-center py-4">
        <a routerLink="/" class="logo flex align-center gap-2">
          <div class="logo-icon"></div>
          <span class="text-xl font-bold">Edu<span class="text-primary">Sphere</span></span>
        </a>

        <div class="nav-links flex gap-6 align-center">
          <a routerLink="/courses" class="nav-link">Courses</a>
          
          <ng-container *ngIf="!auth.isAuthenticated()">
            <a routerLink="/login" class="nav-link">Login</a>
            <a routerLink="/register" class="btn btn-primary">Sign Up</a>
          </ng-container>

          <ng-container *ngIf="auth.isAuthenticated()">
            <a routerLink="/dashboard" class="nav-link">Dashboard</a>
            <div class="user-menu flex align-center gap-4 ml-4 pl-4 border-l">
              <span class="text-sm font-medium">{{ auth.currentUser()?.name }}</span>
              <button (click)="auth.logout()" class="btn btn-outline btn-sm shadow-sm">Logout</button>
            </div>
          </ng-container>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(30, 41, 59, 0.8);
      backdrop-filter: blur(12px);
    }
    .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
    .ml-4 { margin-left: 1rem; }
    .pl-4 { padding-left: 1rem; }
    .border-l { border-left: 1px solid var(--border); }
    .text-xl { font-size: 1.25rem; }
    .text-sm { font-size: 0.875rem; }
    .font-bold { font-weight: 700; }
    .font-medium { font-weight: 500; }
    
    .logo-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      box-shadow: 0 4px 6px rgba(99, 102, 241, 0.3);
    }
    
    .nav-link {
      font-weight: 500;
      color: var(--text-muted);
      position: relative;
    }
    .nav-link:hover {
      color: var(--primary);
    }
    .nav-link::after {
      content: '';
      position: absolute;
      width: 0;
      height: 2px;
      bottom: -4px;
      left: 0;
      background: var(--primary);
      transition: width 0.3s ease;
    }
    .nav-link:hover::after {
      width: 100%;
    }
    .btn-sm {
      padding: 0.4rem 0.8rem;
      font-size: 0.875rem;
    }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService) {}
}
