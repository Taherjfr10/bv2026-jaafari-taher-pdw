import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize, take } from 'rxjs';
import { AuthService } from '@auth/service';
import { Brand } from '@core/component/brand/brand';
import { Button } from '@core/component/button/button';
import { NotificationService } from '@core/component/notification/notification.service';
import { AppRoutes } from '@core/data';

@Component({
  selector: 'app-session-page',
  imports: [Brand, Button],
  templateUrl: './session-page.html',
  styleUrl: './session-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly session = this.auth.session;
  protected readonly loggingOut = signal(false);

  ngOnInit(): void {
    this.auth
      .restoreSession()
      .pipe(take(1))
      .subscribe((authenticated) => {
        if (!authenticated) {
          void this.router.navigateByUrl(AppRoutes.AUTH_LOGIN);
        }
      });
  }

  logout(): void {
    this.loggingOut.set(true);
    this.auth
      .logout()
      .pipe(
        take(1),
        finalize(() => this.loggingOut.set(false)),
      )
      .subscribe({
        next: () => {
          this.notifications.success('Vous êtes déconnecté.');
          void this.router.navigateByUrl(AppRoutes.AUTH_LOGIN);
        },
        error: () => {
          void this.router.navigateByUrl(AppRoutes.AUTH_LOGIN);
        },
      });
  }
}
