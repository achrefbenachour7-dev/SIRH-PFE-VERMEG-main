import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiIconComponent } from '../components/ui-icon.component';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { JobOffer } from '../models';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [CommonModule, RouterLink, UiIconComponent],
  template: `
    <div class="landing-page">
      <header class="marketing-nav">
        <a class="brand-block" routerLink="/">
          <span class="brand-wordmark" aria-label="vermeg">
            <span class="brand-slash">/</span><span class="brand-name">vermeg</span>
          </span>
        </a>

        <div class="d-flex gap-2">
          <a class="ghost-btn" routerLink="/jobs">Offres</a>
          <a class="primary-btn" [routerLink]="auth.user() ? auth.routeForRole(auth.user()!.role) : '/auth/login'">
            {{ auth.user() ? 'Mon espace' : 'Connexion' }}
          </a>
        </div>
      </header>

      <section class="hero-panel">
        <div class="hero-copy">
          <p class="eyebrow">Plateforme SIRH VERMEG</p>
          <h1 class="hero-title">L'experience RH digitale de VERMEG, du recrutement interne a la decision manageriale.</h1>
          <p class="hero-subtitle">
            Un portail unifie pour les collaborateurs, managers, recruteurs et RH,
            avec suivi des offres, candidatures, validations et communications internes.
          </p>

          <div class="d-flex flex-wrap gap-3 mt-4">
            <a class="primary-btn" routerLink="/jobs">Voir les offres</a>
            <a class="ghost-btn" routerLink="/auth/login">Acceder a la plateforme</a>
          </div>

          <div class="hero-highlights mt-4">
            <div class="hero-highlight">
              <span class="feature-icon"><app-ui-icon name="role" /></span>
              <strong>SSO securise</strong>
              <span>Keycloak, roles et acces centralises</span>
            </div>
            <div class="hero-highlight">
              <span class="feature-icon"><app-ui-icon name="dashboard" /></span>
              <strong>Tableaux de bord metier</strong>
              <span>Employee, manager, RH et candidat</span>
            </div>
            <div class="hero-highlight">
              <span class="feature-icon"><app-ui-icon name="applications" /></span>
              <strong>Parcours recrutement</strong>
              <span>Offres, candidatures, entretiens, validation</span>
            </div>
          </div>
        </div>

        <div class="hero-stats">
          <div class="metric-card">
            <span class="metric-value">{{ jobs().length }}</span>
            <span class="metric-label">Offres publiees</span>
          </div>
          <div class="metric-card">
            <span class="metric-value">4</span>
            <span class="metric-label">Espaces metier</span>
          </div>
          <div class="metric-card">
            <span class="metric-value">24/7</span>
            <span class="metric-label">Suivi RH et recrutement</span>
          </div>
        </div>
      </section>

      <section class="content-section">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Recrutement interne</p>
            <h2 class="section-title">Opportunites disponibles</h2>
          </div>
          <a class="ghost-btn" routerLink="/jobs">Tout voir</a>
        </div>

        <div class="row g-4">
          <div class="col-lg-4 col-md-6" *ngFor="let job of jobs()">
            <article class="job-card h-100">
              <div class="job-card-top">
                <span class="chip">{{ job.type }}</span>
                <span class="text-secondary small">Cloture {{ job.closing_date | date:'dd/MM/yyyy' }}</span>
              </div>
              <h3>{{ job.title }}</h3>
              <p class="text-secondary">{{ job.department }} · {{ job.salary_range }}</p>
              <p class="job-description">{{ job.description }}</p>
              <a class="text-link mt-auto" routerLink="/jobs">Consulter</a>
            </article>
          </div>
        </div>
      </section>
    </div>
  `
})
export class LandingPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  readonly jobs = signal<JobOffer[]>([]);

  ngOnInit(): void {
    this.api.getPublicJobs().subscribe({
      next: (jobs) => this.jobs.set(Array.isArray(jobs) ? jobs : []),
      error: () => this.jobs.set([])
    });
  }
}
