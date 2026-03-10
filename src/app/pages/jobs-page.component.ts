import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AppShellComponent } from '../components/app-shell.component';
import { Application, JobOffer } from '../models';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-jobs-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AppShellComponent],
  template: `
    <ng-container *ngIf="auth.user(); else publicJobs">
      <app-shell [user]="auth.user()" title="Offres de recrutement" (logout)="auth.logout()">
        <section class="section-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Mobilite & recrutement</p>
              <h2 class="section-title">Offres internes et externes</h2>
            </div>
            <button
              *ngIf="canPublish"
              class="primary-btn"
              type="button"
              (click)="showCreate.set(!showCreate())"
            >
              {{ showCreate() ? 'Fermer' : 'Nouvelle offre' }}
            </button>
          </div>

          <form *ngIf="showCreate()" class="row g-3 mb-4" (ngSubmit)="createJob()">
            <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="jobForm.title" name="title" placeholder="Titre" required /></div>
            <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="jobForm.department" name="department" placeholder="Departement" required /></div>
            <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="jobForm.salary_range" name="salary_range" placeholder="Salaire" required /></div>
            <div class="col-md-6"><input class="form-control app-input" type="date" [(ngModel)]="jobForm.closing_date" name="closing_date" required /></div>
            <div class="col-md-6">
              <select class="form-select app-input" [(ngModel)]="jobForm.type" name="type">
                <option value="INTERNAL">Interne</option>
                <option value="EXTERNAL">Externe</option>
              </select>
            </div>
            <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="jobForm.requirements" name="requirements" placeholder="Requirements" /></div>
            <div class="col-12"><textarea class="form-control app-input" [(ngModel)]="jobForm.description" name="description" rows="4" placeholder="Description" required></textarea></div>
            <div class="col-12"><button class="primary-btn" type="submit">Publier</button></div>
          </form>

          <div class="row g-4">
            <div class="col-xl-4 col-md-6" *ngFor="let job of jobs()">
              <article class="job-card h-100">
                <div class="job-card-top">
                  <span class="chip">{{ job.type }}</span>
                  <span class="small text-secondary">{{ job.closing_date | date:'dd/MM/yyyy' }}</span>
                </div>
                <h3>{{ job.title }}</h3>
                <p class="text-secondary">{{ job.department }} · {{ job.salary_range }}</p>
                <p class="job-description">{{ job.description }}</p>
                <button class="ghost-btn mt-auto" type="button" (click)="selectJob(job)">Postuler</button>
              </article>
            </div>
          </div>
        </section>

        <section *ngIf="selectedJob()" class="section-card mt-4">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Candidature</p>
              <h2 class="section-title">{{ selectedJob()!.title }}</h2>
            </div>
            <button class="ghost-btn" type="button" (click)="selectedJob.set(null)">Fermer</button>
          </div>

          <form class="row g-3" (ngSubmit)="apply()">
            <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="applicationForm.full_name" name="full_name" placeholder="Nom complet" required /></div>
            <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="applicationForm.email" name="email" placeholder="Email" required /></div>
            <div class="col-md-4"><input class="form-control app-input" [(ngModel)]="applicationForm.phone" name="phone" placeholder="Telephone" required /></div>
            <div class="col-md-4"><input class="form-control app-input" [(ngModel)]="applicationForm.city" name="city" placeholder="Ville" required /></div>
            <div class="col-md-4"><input class="form-control app-input" [(ngModel)]="applicationForm.country" name="country" placeholder="Pays" required /></div>
            <div class="col-12"><textarea class="form-control app-input" [(ngModel)]="applicationForm.cover_letter" name="cover_letter" rows="4" placeholder="Lettre de motivation"></textarea></div>
            <div class="col-12"><button class="primary-btn" type="submit">Envoyer ma candidature</button></div>
          </form>
        </section>
      </app-shell>
    </ng-container>

    <ng-template #publicJobs>
      <div class="landing-page">
        <header class="marketing-nav">
          <a class="brand-block" routerLink="/">
            <span class="brand-wordmark" aria-label="vermeg">
              <span class="brand-slash">/</span><span class="brand-name">vermeg</span>
            </span>
          </a>
          <div class="d-flex gap-2">
            <a class="ghost-btn" routerLink="/">Accueil</a>
            <a class="primary-btn" routerLink="/auth/login">Connexion</a>
          </div>
        </header>
        <section class="content-section pt-4">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Portail carriere</p>
              <h2 class="section-title">Toutes les offres disponibles</h2>
            </div>
          </div>
          <div class="row g-4">
            <div class="col-xl-4 col-md-6" *ngFor="let job of jobs()">
              <article class="job-card h-100">
                <div class="job-card-top">
                  <span class="chip">{{ job.type }}</span>
                  <span class="small text-secondary">{{ job.closing_date | date:'dd/MM/yyyy' }}</span>
                </div>
                <h3>{{ job.title }}</h3>
                <p class="text-secondary">{{ job.department }} · {{ job.salary_range }}</p>
                <p class="job-description">{{ job.description }}</p>
                <a class="text-link mt-auto" routerLink="/auth/login">Se connecter pour postuler</a>
              </article>
            </div>
          </div>
        </section>
      </div>
    </ng-template>
  `
})
export class JobsPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

  readonly jobs = signal<JobOffer[]>([]);
  readonly showCreate = signal(false);
  readonly selectedJob = signal<JobOffer | null>(null);

  readonly jobForm = {
    title: '',
    department: '',
    description: '',
    salary_range: '',
    requirements: '',
    closing_date: '',
    type: 'INTERNAL'
  };

  readonly applicationForm = {
    full_name: this.auth.user()?.full_name ?? '',
    email: this.auth.user()?.email ?? '',
    phone: this.auth.user()?.phone ?? '',
    city: this.auth.user()?.city ?? '',
    country: this.auth.user()?.country ?? '',
    cover_letter: ''
  };

  get canPublish(): boolean {
    return ['HR_ADMIN', 'MANAGER', 'RECRUITER'].includes(this.auth.user()?.role ?? '');
  }

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.api.getPublicJobs().subscribe({
      next: (jobs) => this.jobs.set(Array.isArray(jobs) ? jobs : []),
      error: () => this.jobs.set([])
    });
  }

  createJob(): void {
    this.api.createJob(this.jobForm).subscribe({
      next: () => {
        this.showCreate.set(false);
        this.loadJobs();
      }
    });
  }

  selectJob(job: JobOffer): void {
    this.selectedJob.set(job);
  }

  apply(): void {
    const job = this.selectedJob();
    if (!job) {
      return;
    }

    this.api.applyToJob(job.id, this.applicationForm).subscribe({
      next: () => {
        this.selectedJob.set(null);
      }
    });
  }
}
