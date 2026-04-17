import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="hero">
      <div class="container animate-fade-in-up flex flex-col align-center text-center">
        <div class="badge mb-6">🚀 Elevate Your Career</div>
        <h1 class="hero-title">
          Scale Your Skills with <br/>
          <span class="gradient-text">World-Class Courses</span>
        </h1>
        <p class="hero-subtitle mb-8">
          Join thousands of learners achieving their career goals with premium content from top industry experts.
        </p>
        <div class="flex gap-4">
          <a routerLink="/courses" class="btn btn-primary btn-lg">Explore Courses</a>
          <a routerLink="/register" class="btn btn-outline btn-lg bg-surface">Get Started Free</a>
        </div>
        
        <div class="stats grid grid-cols-3 mt-12 w-full max-w-4xl gap-8">
          <div class="stat-card card text-center">
            <h3 class="stat-value text-primary">500+</h3>
            <p class="text-muted text-sm uppercase tracking-wider font-medium">Premium Courses</p>
          </div>
          <div class="stat-card card text-center">
            <h3 class="stat-value text-secondary">2M+</h3>
            <p class="text-muted text-sm uppercase tracking-wider font-medium">Active Learners</p>
          </div>
          <div class="stat-card card text-center">
            <h3 class="stat-value text-success">98%</h3>
            <p class="text-muted text-sm uppercase tracking-wider font-medium">Success Rate</p>
          </div>
        </div>
      </div>
      <div class="hero-bg-glow"></div>
    </div>
  `,
  styles: [`
    .hero {
      min-height: calc(100vh - 80px);
      display: flex;
      align-items: center;
      position: relative;
      overflow: hidden;
      padding: 4rem 0;
    }
    .w-full { width: 100%; }
    .max-w-4xl { max-width: 56rem; }
    .badge {
      padding: 0.5rem 1rem;
      background: rgba(99, 102, 241, 0.1);
      color: var(--primary);
      border-radius: 2rem;
      font-weight: 600;
      font-size: 0.875rem;
      border: 1px solid rgba(99, 102, 241, 0.2);
    }
    .hero-title {
      font-size: 4rem;
      line-height: 1.1;
      letter-spacing: -0.02em;
      margin-bottom: 1.5rem;
    }
    .gradient-text {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-subtitle {
      font-size: 1.25rem;
      color: var(--text-muted);
      max-width: 600px;
    }
    .btn-lg {
      padding: 1rem 2rem;
      font-size: 1.125rem;
    }
    .tracking-wider { letter-spacing: 0.05em; }
    .uppercase { text-transform: uppercase; }
    .stat-value {
      font-size: 2.5rem;
      margin-bottom: 0.5rem;
    }
    .stat-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(8px);
    }
    .hero-bg-glow {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 600px;
      height: 600px;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(15, 23, 42, 0) 70%);
      z-index: -1;
      pointer-events: none;
    }
  `]
})
export class HomeComponent {}
