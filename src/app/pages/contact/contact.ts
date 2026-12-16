import { Component, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { externalLinks, photos } from '../../shared/assets';
import { siteContent } from '../../shared/content';
import { PhotoFrame } from '../../shared/photo-frame/photo-frame';

@Component({
  selector: 'app-contact',
  imports: [FormsModule, PhotoFrame],
  templateUrl: './contact.html',
})
export class ContactPage {
  protected readonly copy = siteContent.contact;
  protected readonly hero = photos.contactHero;
  protected readonly email = externalLinks.email;
  protected readonly attempted = signal(false);
  protected readonly acknowledged = signal(false);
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
    if (form.invalid) {
      const first = document.querySelector<HTMLElement>(
        '.contact-form input.ng-invalid, .contact-form textarea.ng-invalid, .contact-form select.ng-invalid',
      );
      first?.focus();
      return;
    }
    this.acknowledged.set(true);
  }
}
