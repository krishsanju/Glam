import { Module, Global } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { PushNotificationService } from './push-notification.service';
import { JwtModule } from '@nestjs/jwt';

@Global()
@Module({
  imports: [JwtModule.register({})], // Gateway needs JwtService
  providers: [NotificationsGateway, PushNotificationService],
  exports: [NotificationsGateway, PushNotificationService],
})
export class NotificationsModule {}