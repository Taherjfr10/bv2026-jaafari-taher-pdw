import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from './notification.service';

@Component({
  selector: 'app-notification-outlet',
  templateUrl: './notification-outlet.html',
  styleUrl: './notification-outlet.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationOutlet {
  private readonly notifications = inject(NotificationService);

  protected readonly items = this.notifications.items;

  dismiss(id: number): void {
    this.notifications.dismiss(id);
  }
}
