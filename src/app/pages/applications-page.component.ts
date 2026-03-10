import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppShellComponent } from '../components/app-shell.component';
import { Application } from '../models';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-applications-page',
  standalone: true,
  imports: [CommonModule, FormsModule, AppShellComponent],
  template: `
    <app-shell [user]="auth.user()" title="Candidatures" (logout)="auth.logout()">
      <section class="section-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">{{ canModerate ? 'Validation RH / manager' : 'Suivi candidat' }}</p>
            <h2 class="section-title">{{ canModerate ? 'Pipeline de recrutement' : 'Mes candidatures' }}</h2>
          </div>
        </div>

        <div class="mb-3" *ngIf="canModerate">
          <input type="text" class="form-control app-input" placeholder="Rechercher (candidat, email, poste...)" [ngModel]="searchQuery()" (ngModelChange)="searchQuery.set($event)" />
        </div>

        <div class="data-table-wrap" *ngIf="filteredApplications().length; else empty">
          <table class="data-table">
            <thead>
              <tr>
                <th>Poste</th>
                <th>Candidat</th>
                <th>Coordonnees</th>
                <th>Date</th>
                <th>Statut</th>
                <th *ngIf="canModerate">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of filteredApplications()" [class.row-rejected]="item.status === 'REJECTED'">
                <td>
                  <div class="fw-semibold">{{ item.job_title || 'Offre interne' }}</div>
                  <div class="small text-secondary">{{ item.cover_letter || 'Aucune lettre jointe' }}</div>
                </td>
                <td>
                  <div class="fw-semibold">{{ item.full_name }}</div>
                  <div class="small text-secondary">{{ item.email }}</div>
                </td>
                <td>{{ item.phone }}<br /><span class="small text-secondary">{{ item.city }}, {{ item.country }}</span></td>
                <td>{{ item.applied_at | date:'dd/MM/yyyy HH:mm' }}</td>
                <td><span class="status-badge" [ngClass]="statusClass(item.status)">{{ statusLabel(item.status) }}</span></td>
                <td *ngIf="canModerate">
                  <div class="inline-actions">
                    <button class="ghost-btn" type="button" (click)="updateStatus(item.id, 'REJECTED')">Refuser</button>
                    <button class="primary-btn" type="button" (click)="updateStatus(item.id, 'APPROVED')">Valider</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #empty>
          <div class="empty-state">Aucune candidature disponible.</div>
        </ng-template>
      </section>
    </app-shell>
  `
})
export class ApplicationsPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  readonly applications = signal<Application[]>([]);
  searchQuery = signal('');

  readonly filteredApplications = computed(() => {
    const list = this.applications();
    const q = (this.searchQuery() || '').toLowerCase().trim();
    if (!q) {
      const rejected = list.filter((a) => a.status === 'REJECTED');
      const others = list.filter((a) => a.status !== 'REJECTED');
      return [...others, ...rejected];
    }
    const filtered = list.filter(
      (a) =>
        (a.full_name && a.full_name.toLowerCase().includes(q)) ||
        (a.email && a.email.toLowerCase().includes(q)) ||
        (a.job_title && a.job_title.toLowerCase().includes(q)) ||
        (a.cover_letter && a.cover_letter.toLowerCase().includes(q))
    );
    const rejected = filtered.filter((a) => a.status === 'REJECTED');
    const others = filtered.filter((a) => a.status !== 'REJECTED');
    return [...others, ...rejected];
  });

  get canModerate(): boolean {
    return ['HR_ADMIN', 'MANAGER', 'RECRUITER'].includes(this.auth.user()?.role ?? '');
  }

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.api.getApplications().subscribe({
      next: (items) => this.applications.set(Array.isArray(items) ? items : []),
      error: () => this.applications.set([])
    });
  }

  updateStatus(id: number, status: string): void {
    if (!this.canModerate) {
      return;
    }

    this.api.updateApplicationStatus(id, status).subscribe({
      next: () => this.loadApplications()
    });
  }

  statusClass(status: string): string {
    if (['APPROVED', 'HIRED'].includes(status)) return 'is-success';
    if (['PENDING', 'SHORTLISTED', 'INTERVIEW_SCHEDULED'].includes(status)) return 'is-warning';
    if (status === 'REJECTED') return 'is-danger';
    return '';
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'PENDING':
      case 'SHORTLISTED':
        return 'En attente';
      case 'APPROVED':
        return 'Valide';
      case 'INTERVIEW_SCHEDULED':
        return 'Entretien planifie';
      case 'REJECTED':
        return 'Refuse';
      case 'HIRED':
        return 'Recrute';
      default:
        return status;
    }
  }
}

