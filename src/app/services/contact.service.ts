import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface ContactMessage {
  firstName: string;
  lastName: string;
  fiance: string;
  email: string;
  weddingDate: string;
  referral: string;
  priority: string;
  message: string;
  botcheck: string;
}

interface Web3FormsResponse {
  success: boolean;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  send(message: ContactMessage): Observable<void> {
    if (message.botcheck.trim()) {
      return of(undefined);
    }

    const name = `${message.firstName} ${message.lastName}`.trim();

    return this.http
      .post<Web3FormsResponse>('https://api.web3forms.com/submit', {
        access_key: environment.web3formsAccessKey,
        subject: `New Contact Form Submission from ${name}`,
        from_name: name,
        replyto: message.email,
        email: message.email,
        botcheck: false,
        'First name': message.firstName,
        'Last name': message.lastName,
        "Fiancé's name": message.fiance,
        'Wedding date': message.weddingDate,
        'How did you hear about us': message.referral,
        'Most important thing': message.priority,
        Message: message.message,
      })
      .pipe(
        map((response) => {
          if (!response?.success) {
            throw new Error(response?.message || 'Web3Forms rejected the submission.');
          }
        }),
      );
  }
}
