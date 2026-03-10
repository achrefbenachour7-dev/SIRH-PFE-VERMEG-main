import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppShellComponent } from '../components/app-shell.component';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [CommonModule, FormsModule, AppShellComponent],
  template: `
    <app-shell [user]="auth.user()" title="Mon profil" (logout)="auth.logout()">
      <section class="section-card profile-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Informations personnelles</p>
            <h2 class="section-title">Mettre a jour le profil</h2>
          </div>
        </div>

        <form class="row g-3" (ngSubmit)="save()">
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.full_name" name="full_name" placeholder="Nom complet" required /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.email" name="email" placeholder="Email" disabled /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.department" name="department" placeholder="Departement" /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.position" name="position" placeholder="Poste" /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.phone" name="phone" placeholder="Telephone" /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.diploma" name="diploma" placeholder="Diplome" /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.country" name="country" placeholder="Pays" /></div>
          <div class="col-md-6"><input class="form-control app-input" [(ngModel)]="form.city" name="city" placeholder="Ville" /></div>
          <div class="col-12" *ngIf="message()">
            <div class="alert alert-success py-2 mb-0">{{ message() }}</div>
          </div>
          <div class="col-12"><button class="primary-btn" type="submit">Enregistrer</button></div>
        </form>
      </section>
    </app-shell>
  `
})
export class ProfilePageComponent {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  readonly message = signal('');

  readonly form = {
    full_name: this.auth.user()?.full_name ?? '',
    email: this.auth.user()?.email ?? '',
    department: this.auth.user()?.department ?? '',
    position: this.auth.user()?.position ?? '',
    phone: this.auth.user()?.phone ?? '',
    diploma: this.auth.user()?.diploma ?? '',
    country: this.auth.user()?.country ?? '',
    city: this.auth.user()?.city ?? ''
  };

  save(): void {
    this.api.updateProfile(this.form).subscribe({
      next: ({ user }) => {
        this.auth.user.set(user);
        this.message.set('Profil mis a jour.');
      }
    });
  }
}
