import { Module } from '@nestjs/common';
import { ArtistMatchingService } from './artist-matching.service';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [PrismaModule, NotificationsModule],
  providers: [ArtistMatchingService],
  exports: [ArtistMatchingService],
})
export class ArtistMatchingModule {}