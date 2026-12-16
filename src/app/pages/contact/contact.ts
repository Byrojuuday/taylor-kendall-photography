import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { photos } from '../../shared/assets';
import { siteContent } from '../../shared/content';
import { PhotoFrame } from '../../shared/photo-frame/photo-frame';
import { ContactMessage, ContactService } from '../../services/contact.service';

type ContactStatus = 'idle' | 'sending' | 'sent' | 'error';

@Component({
  selector: 'app-contact',
  imports: [FormsModule, PhotoFrame],
  templateUrl: './contact.html',
})
export class ContactPage {
  private readonly contactService = inject(ContactService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly copy = siteContent.contact;
  protected readonly hero = photos.contactHero;
  protected readonly attempted = signal(false);
  protected readonly status = signal<ContactStatus>('idle');
  protected readonly weddingDateLabel = signal('');

  protected onWeddingDate(value: string): void {
    if (!value) {
      this.weddingDateLabel.set('');
      return;
    }
    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) {
      this.weddingDateLabel.set('');
      return;
    }
    this.weddingDateLabel.set(
      new Date(year, month - 1, day).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    );
  }

  protected onSubmit(form: NgForm): void {
    this.attempted.set(true);
    if (form.invalid || this.status() === 'sending') {
      const first = document.querySelector<HTMLElement>(
        '.contact-form input.ng-invalid:not(#botcheck), .contact-form textarea.ng-invalid, .contact-form select.ng-invalid',
      );
      first?.focus();
      return;
    }

    const value = form.value as Partial<ContactMessage>;
    const message: ContactMessage = {
      firstName: value.firstName?.trim() ?? '',
      lastName: value.lastName?.trim() ?? '',
      fiance: value.fiance?.trim() ?? '',
      email: value.email?.trim() ?? '',
      weddingDate: this.weddingDateLabel() || value.weddingDate || '',
      referral: value.referral?.trim() ?? '',
      priority: value.priority?.trim() ?? '',
      message: value.message?.trim() ?? '',
      botcheck: value.botcheck?.trim() ?? '',
    };

    this.status.set('sending');
    this.contactService
      .send(message)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          form.resetForm();
          this.attempted.set(false);
          this.weddingDateLabel.set('');
          this.status.set('sent');
        },
        error: () => this.status.set('error'),
      });
  }
}
