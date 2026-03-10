import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppShellComponent } from '../components/app-shell.component';
import { User } from '../models';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [CommonModule, FormsModule, AppShellComponent],
  template: `
    <app-shell [user]="auth.user()" title="Utilisateurs" (logout)="auth.logout()">
      <section class="section-card">
        <div class="section-heading d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <p class="eyebrow">Administration RH</p>
            <h2 class="section-title">Gestion des roles et profils</h2>
          </div>
          <button class="primary-btn" type="button" (click)="showAddUser = true">Ajout</button>
        </div>

        <div class="modal-overlay" *ngIf="showAddUser" (click)="showAddUser = false">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h3 class="section-title mb-0">Ajout</h3>
              <button class="ghost-btn ghost-btn-sm" type="button" (click)="showAddUser = false">Fermer</button>
            </div>
            <form (ngSubmit)="addUser()">
              <div class="mb-2">
                <label class="form-label">Email</label>
                <input type="email" class="form-control app-input" [(ngModel)]="newUser.email" name="newEmail" required />
              </div>
              <div class="mb-2">
                <label class="form-label">Nom complet</label>
                <input type="text" class="form-control app-input" [(ngModel)]="newUser.full_name" name="newFullName" required />
              </div>
              <div class="mb-2">
                <label class="form-label">Mot de passe</label>
                <input type="password" class="form-control app-input" [(ngModel)]="newUser.password" name="newPassword" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Role</label>
                <select class="form-select app-input" [(ngModel)]="newUser.role" name="newRole">
                  <option *ngFor="let role of roles" [value]="role">{{ role }}</option>
                </select>
              </div>
              <p class="text-danger small mb-2" *ngIf="addUserError">{{ addUserError }}</p>
              <button class="primary-btn w-100" type="submit">Ajout</button>
            </form>
          </div>
        </div>

        <div class="data-table-wrap" *ngIf="users().length; else empty">
          <table class="data-table">
            <thead>
              <tr>
                <th>Collaborateur</th>
                <th>Departement</th>
                <th>Poste</th>
                <th>Role</th>
                <th>Maj role</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users()">
                <td>
                  <div class="fw-semibold">{{ user.full_name }}</div>
                  <div class="small text-secondary">{{ user.email }}</div>
                </td>
                <td>{{ user.department || 'N/A' }}</td>
                <td>{{ user.position || 'N/A' }}</td>
                <td><span class="status-badge">{{ user.role }}</span></td>
                <td>
                  <div class="inline-actions">
                    <select class="form-select app-input" [(ngModel)]="draftRoles[user.id]" [name]="'role-' + user.id">
                      <option *ngFor="let role of roles" [value]="role">{{ role }}</option>
                    </select>
                    <button class="primary-btn" type="button" (click)="saveRole(user.id)">Enregistrer</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ng-template #empty>
          <div class="empty-state">Aucun utilisateur disponible.</div>
        </ng-template>
      </section>
    </app-shell>
  `
})
export class UsersPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  readonly users = signal<User[]>([]);
  readonly roles = ['EMPLOYEE', 'MANAGER', 'HR_ADMIN', 'RECRUITER', 'CANDIDATE'];
  draftRoles: Record<number, string> = {};
  showAddUser = false;
  newUser = { email: '', full_name: '', password: '', role: 'EMPLOYEE' };
  addUserError = '';

  ngOnInit(): void {
    this.loadUsers();
  }

  addUser(): void {
    this.addUserError = '';
    if (!this.newUser.email?.trim() || !this.newUser.password) {
      this.addUserError = 'Email et mot de passe requis';
      return;
    }
    this.api.createUser({
      email: this.newUser.email.trim(),
      full_name: this.newUser.full_name?.trim() || this.newUser.email.trim(),
      password: this.newUser.password,
      role: this.newUser.role
    }).subscribe({
      next: () => {
        this.showAddUser = false;
        this.newUser = { email: '', full_name: '', password: '', role: 'EMPLOYEE' };
        this.loadUsers();
      },
      error: (err) => {
        this.addUserError = err.error?.error || 'Creation impossible';
      }
    });
  }

  loadUsers(): void {
    this.api.getUsers().subscribe({
      next: (items) => {
        const safe = Array.isArray(items) ? items : [];
        this.users.set(safe);
        this.draftRoles = safe.reduce<Record<number, string>>((acc, user) => {
          acc[user.id] = user.role;
          return acc;
        }, {});
      },
      error: () => this.users.set([])
    });
  }

  saveRole(id: number): void {
    const role = this.draftRoles[id];
    if (!role) {
      return;
    }

    this.api.updateUserRole(id, role).subscribe({
      next: () => this.loadUsers()
    });
  }
}

