import { Module } from '@nestjs/common';
import { ArtistMatchingService } from './artist-matching.service';

@Module({
  providers: [ArtistMatchingService],
  exports: [ArtistMatchingService],
})
export class ArtistMatchingModule {}