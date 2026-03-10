import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card auth-card-wide">
        <a class="brand-block justify-content-center mb-4" routerLink="/">
          <span class="brand-wordmark" aria-label="vermeg">
            <span class="brand-slash">/</span><span class="brand-name">vermeg</span>
          </span>
        </a>

        <p class="eyebrow text-center">Inscription candidat</p>
        <h1 class="text-center page-title mb-4">Rejoindre VERMEG</h1>

        <div class="social-auth-grid mb-4">
          <button class="social-btn" type="button" (click)="auth.socialLogin('google')">S'inscrire avec Google</button>
          <button class="social-btn" type="button" (click)="auth.socialLogin('facebook')">S'inscrire avec Facebook</button>
        </div>

        <div class="auth-divider"><span>ou completez le formulaire candidat</span></div>

        <form class="row g-3" (ngSubmit)="submit()">
          <div class="col-md-6">
            <input class="form-control app-input" [(ngModel)]="form.full_name" name="full_name" placeholder="Nom complet" required />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" type="email" [(ngModel)]="form.email" name="email" placeholder="Email" required />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" type="password" [(ngModel)]="form.password" name="password" placeholder="Mot de passe" required />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" type="password" [(ngModel)]="confirmPassword" name="confirmPassword" placeholder="Confirmer le mot de passe" required />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" [(ngModel)]="form.phone" name="phone" placeholder="Telephone" />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" [(ngModel)]="form.country" name="country" placeholder="Pays" />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" [(ngModel)]="form.city" name="city" placeholder="Ville" />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" [(ngModel)]="form.position" name="position" placeholder="Poste souhaite" />
          </div>
          <div class="col-md-6">
            <input class="form-control app-input" [(ngModel)]="form.department" name="department" placeholder="Departement" />
          </div>
          <div class="col-12">
            <input class="form-control app-input" [(ngModel)]="form.diploma" name="diploma" placeholder="Diplome" />
          </div>
          <div class="col-12" *ngIf="error()">
            <div class="alert alert-danger py-2 mb-0">{{ error() }}</div>
          </div>
          <div class="col-12">
            <button class="primary-btn w-100" type="submit" [disabled]="loading()">
              {{ loading() ? 'Creation...' : 'Creer mon compte' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class RegisterPageComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');
  confirmPassword = '';
  readonly form = {
    full_name: '',
    email: '',
    password: '',
    phone: '',
    country: '',
    city: '',
    position: '',
    department: '',
    diploma: ''
  };

  async submit(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    if (this.form.password !== this.confirmPassword) {
      this.error.set('La confirmation du mot de passe ne correspond pas.');
      this.loading.set(false);
      return;
    }
    try {
      const user = await this.auth.register(this.form);
      await this.router.navigateByUrl(this.auth.routeForRole(user.role));
    } catch (e: unknown) {
      const msg = (e as { error?: { error?: string } })?.error?.error;
      this.error.set(msg || 'Inscription impossible. Verifie Keycloak et le backend.');
    } finally {
      this.loading.set(false);
    }
  }
}
