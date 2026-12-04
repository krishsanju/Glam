import { Module } from '@nestjs/common';
import { ArtistsService } from './artists.service';
import { PrismaModule } from '../prisma/prisma.module';
import { ArtistsController } from './artists.controller';

@Module({
  imports: [PrismaModule],
  providers: [ArtistsService],
  exports: [ArtistsService],
  controllers: [ArtistsController],
})
export class ArtistsModule {}