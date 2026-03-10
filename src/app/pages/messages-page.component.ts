import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppShellComponent } from '../components/app-shell.component';
import { Message, User } from '../models';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

interface Conversation {
  otherUserId: number;
  otherUserName: string;
  lastMessage: Message;
  hasUnread: boolean;
  waitingForReply: boolean;
}

@Component({
  selector: 'app-messages-page',
  standalone: true,
  imports: [CommonModule, FormsModule, AppShellComponent],
  template: `
    <app-shell [user]="auth.user()" title="Messagerie interne" (logout)="auth.logout()">
      <div class="panel-grid">
        <section class="section-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">Conversations</p>
              <h2 class="section-title">Messages recents</h2>
            </div>
          </div>

          <div class="stack-list">
            <article
              class="stack-item stack-item-clickable"
              *ngFor="let conv of conversations()"
              [class.selected]="selectedConversationId() === conv.otherUserId"
              [class.conv-unread]="conv.hasUnread"
              (click)="openConversation(conv.otherUserId)"
            >
              <div class="message-bubble">
                <div class="d-flex justify-content-between align-items-start gap-2">
                  <div class="fw-semibold">{{ conv.otherUserName }}</div>
                  <span class="message-state-badge" *ngIf="conv.hasUnread">Nouveau</span>
                  <span class="message-state-badge is-muted" *ngIf="!conv.hasUnread && conv.waitingForReply">A repondre</span>
                </div>
                <div class="conversation-preview" [class.is-unread]="conv.hasUnread">
                  {{ conv.lastMessage.content | slice:0:60 }}{{ conv.lastMessage.content.length > 60 ? '...' : '' }}
                </div>
                <div class="message-meta">{{ conv.lastMessage.created_at | date:'dd/MM/yyyy HH:mm' }}</div>
              </div>
            </article>
            <div class="empty-state" *ngIf="!conversations().length">Aucun message disponible.</div>
          </div>
        </section>

        <section class="section-card">
          <ng-container *ngIf="selectedConversationId(); else newMessageForm">
            <div class="section-heading d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <p class="eyebrow">Discussion</p>
                <h2 class="section-title">{{ getOtherUserName(selectedConversationId()!) }}</h2>
              </div>
            </div>

            <div class="conversation-thread">
              <article class="stack-item" *ngFor="let msg of threadMessages()">
                <div class="message-bubble" [class.sent]="isSentByMe(msg)" [class.received-unread]="isUnreadIncoming(msg)">
                  <div class="fw-semibold">{{ isSentByMe(msg) ? 'Moi' : getOtherUserName(msg.sender_id) }}</div>
                  <div>{{ msg.content }}</div>
                  <div class="message-meta">
                    {{ msg.created_at | date:'dd/MM/yyyy HH:mm' }}
                    <span *ngIf="isUnreadIncoming(msg)"> | Nouveau</span>
                    <span *ngIf="!isSentByMe(msg) && !isUnreadIncoming(msg)"> | Recu</span>
                    <span *ngIf="isSentByMe(msg)"> | Envoye</span>
                  </div>
                </div>
              </article>
            </div>

            <form class="mt-3" (ngSubmit)="sendReply()">
              <div class="mb-2">
                <textarea class="form-control app-input" [(ngModel)]="form.content" name="content" rows="3" placeholder="Votre reponse..." required></textarea>
              </div>
              <button class="primary-btn" type="submit">Repondre</button>
            </form>
          </ng-container>

          <ng-template #newMessageForm>
            <div class="section-heading">
              <div>
                <p class="eyebrow">Nouveau message</p>
                <h2 class="section-title">Contacter un collaborateur</h2>
              </div>
            </div>

            <form class="row g-3" (ngSubmit)="sendMessage()">
              <div class="col-12">
                <select class="form-select app-input" [(ngModel)]="form.receiver_id" name="receiver_id" required>
                  <option [ngValue]="0" disabled>Choisir un destinataire</option>
                  <option *ngFor="let user of recipients()" [ngValue]="user.id">{{ user.full_name }} - {{ user.role }}</option>
                </select>
              </div>
              <div class="col-12">
                <textarea class="form-control app-input" [(ngModel)]="form.content" name="content" rows="7" placeholder="Votre message" required></textarea>
              </div>
              <div class="col-12">
                <button class="primary-btn w-100" type="submit">Envoyer</button>
              </div>
            </form>
          </ng-template>
        </section>
      </div>
    </app-shell>
  `
})
export class MessagesPageComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

  readonly messages = signal<Message[]>([]);
  readonly recipients = signal<User[]>([]);
  readonly usersMap = signal<Map<number, string>>(new Map());
  readonly selectedConversationId = signal<number | null>(null);

  readonly form = {
    receiver_id: 0,
    content: ''
  };

  readonly conversations = computed<Conversation[]>(() => {
    const msgs = this.messages();
    const myId = this.auth.user()?.id;
    const users = this.usersMap();
    if (!myId || !msgs.length) return [];

    const byOther = new Map<number, Message[]>();
    for (const m of msgs) {
      const otherId = m.sender_id === myId ? m.receiver_id : m.sender_id;
      if (!byOther.has(otherId)) byOther.set(otherId, []);
      byOther.get(otherId)!.push(m);
    }

    return Array.from(byOther.entries()).map(([otherUserId, ms]) => {
      const sorted = [...ms].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      const last = sorted[0];
      const otherName = last.sender_id === myId
        ? (users.get(last.receiver_id) ?? 'Utilisateur')
        : (last.sender_name ?? users.get(last.sender_id) ?? 'Utilisateur');
      const hasUnread = ms.some((m) => m.receiver_id === myId && m.is_read !== true);
      const waitingForReply = last.receiver_id === myId;
      return { otherUserId, otherUserName: otherName, lastMessage: last, hasUnread, waitingForReply };
    }).sort((a, b) => new Date(b.lastMessage.created_at).getTime() - new Date(a.lastMessage.created_at).getTime());
  });

  readonly threadMessages = computed<Message[]>(() => {
    const sel = this.selectedConversationId();
    const msgs = this.messages();
    const myId = this.auth.user()?.id;
    if (!sel || !myId) return [];
    return msgs
      .filter((m) => (m.sender_id === sel && m.receiver_id === myId) || (m.receiver_id === sel && m.sender_id === myId))
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.api.getMessages().subscribe({
      next: (items) => this.messages.set(Array.isArray(items) ? items : []),
      error: () => this.messages.set([])
    });

    this.api.getUsers().subscribe({
      next: (items) => {
        const arr = Array.isArray(items) ? items : [];
        const currentEmail = this.auth.user()?.email;
        this.recipients.set(arr.filter((u) => u.email !== currentEmail));
        const map = new Map<number, string>();
        arr.forEach((u) => map.set(u.id, u.full_name));
        this.usersMap.set(map);
      },
      error: () => {
        this.recipients.set([]);
        this.usersMap.set(new Map());
      }
    });
  }

  openConversation(otherUserId: number): void {
    this.selectedConversationId.set(otherUserId);
    this.form.receiver_id = otherUserId;
    this.form.content = '';
    this.markThreadAsRead(otherUserId);
  }

  markThreadAsRead(otherUserId: number): void {
    const myId = this.auth.user()?.id;
    if (!myId) return;
    const toMark = this.messages().filter(
      (m) => m.receiver_id === myId && m.sender_id === otherUserId && m.is_read !== true
    );
    toMark.forEach((m) => this.api.markMessageRead(m.id).subscribe());
    if (toMark.length) {
      this.loadData();
    }
  }

  getOtherUserName(userId: number): string {
    return this.usersMap().get(userId) ?? 'Utilisateur';
  }

  isSentByMe(msg: Message): boolean {
    return msg.sender_id === this.auth.user()?.id;
  }

  isUnreadIncoming(msg: Message): boolean {
    return !this.isSentByMe(msg) && msg.receiver_id === this.auth.user()?.id && msg.is_read !== true;
  }

  sendMessage(): void {
    if (!this.form.receiver_id || !this.form.content.trim()) return;
    this.api.sendMessage({
      receiver_id: this.form.receiver_id,
      content: this.form.content.trim()
    }).subscribe({
      next: () => {
        this.form.receiver_id = 0;
        this.form.content = '';
        this.loadData();
      }
    });
  }

  sendReply(): void {
    const sel = this.selectedConversationId();
    if (!sel || !this.form.content.trim()) return;
    this.api.sendMessage({
      receiver_id: sel,
      content: this.form.content.trim()
    }).subscribe({
      next: () => {
        this.form.content = '';
        this.loadData();
      }
    });
  }
}
