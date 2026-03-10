import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Application, Interview, InterviewUpdatePayload, JobOffer, Message, NewsItem, NotificationItem, Stats, User } from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  getPublicJobs(): Observable<JobOffer[]> {
    return this.http.get<JobOffer[]>('/api/public/jobs');
  }

  createJob(payload: Record<string, string>): Observable<JobOffer> {
    return this.http.post<JobOffer>('/api/jobs', payload);
  }

  applyToJob(jobId: number, payload: Record<string, string>): Observable<Application> {
    return this.http.post<Application>(`/api/jobs/${jobId}/apply`, payload);
  }

  getStats(): Observable<Stats> {
    return this.http.get<Stats>('/api/stats');
  }

  getUsers(): Observable<User[]> {
    return this.http.get<User[]>('/api/users');
  }

  updateUserRole(id: number, role: string): Observable<User> {
    return this.http.put<User>(`/api/users/${id}/role`, { role });
  }

  createUser(payload: { email: string; full_name: string; password: string; role: string }): Observable<{ user: User }> {
    return this.http.post<{ user: User }>('/api/auth/admin/create-user', payload);
  }

  getTeam(): Observable<User[]> {
    return this.http.get<User[]>('/api/team');
  }

  getApplications(): Observable<Application[]> {
    return this.http.get<Application[]>('/api/applications');
  }

  updateApplicationStatus(id: number, status: string): Observable<Application> {
    return this.http.put<Application>(`/api/applications/${id}/status`, { status });
  }

  getInterviews(): Observable<Interview[]> {
    return this.http.get<Interview[]>('/api/interviews');
  }

  scheduleInterview(payload: Record<string, string | number>): Observable<Interview> {
    return this.http.post<Interview>('/api/interviews', payload);
  }

  updateInterview(id: number, payload: InterviewUpdatePayload): Observable<Interview> {
    return this.http.put<Interview>(`/api/interviews/${id}`, payload);
  }

  getNews(): Observable<NewsItem[]> {
    return this.http.get<NewsItem[]>('/api/news');
  }

  publishNews(payload: Record<string, string>): Observable<NewsItem> {
    return this.http.post<NewsItem>('/api/news', payload);
  }

  getMessages(): Observable<Message[]> {
    return this.http.get<Message[]>('/api/messages');
  }

  sendMessage(payload: { receiver_id: number; content: string }): Observable<Message> {
    return this.http.post<Message>('/api/messages', payload);
  }

  markMessageRead(id: number): Observable<{ ok: boolean }> {
    return this.http.put<{ ok: boolean }>(`/api/messages/${id}/read`, {});
  }

  getNotifications(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>('/api/notifications');
  }

  createNotification(payload: { user_id: number; message: string; type?: string }): Observable<NotificationItem> {
    return this.http.post<NotificationItem>('/api/notifications', payload);
  }

  markNotificationRead(id: number): Observable<{ ok: boolean }> {
    return this.http.put<{ ok: boolean }>(`/api/notifications/${id}/read`, {});
  }

  updateProfile(payload: Record<string, string>): Observable<{ user: User }> {
    return this.http.put<{ user: User }>('/api/auth/profile', payload);
  }
}

