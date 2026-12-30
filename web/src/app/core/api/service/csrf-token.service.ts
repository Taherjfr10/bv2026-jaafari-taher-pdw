import { DOCUMENT, inject, Injectable } from '@angular/core';

const CSRF_COOKIE_NAMES = ['__Host-hoos-csrf', 'hoos-csrf'] as const;

@Injectable({ providedIn: 'root' })
export class CsrfTokenService {
  private readonly document = inject(DOCUMENT);

  read(): string | null {
    const cookies = this.document.cookie ? this.document.cookie.split('; ') : [];
    for (const name of CSRF_COOKIE_NAMES) {
      const entry = cookies.find((cookie) => cookie.startsWith(`${name}=`));
      if (entry) {
        return decodeURIComponent(entry.slice(name.length + 1));
      }
    }
    return null;
  }
}
