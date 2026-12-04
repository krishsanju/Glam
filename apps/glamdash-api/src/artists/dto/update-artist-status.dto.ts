import {
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { ArtistAvailabilityStatus } from '@prisma/client';
import { Type } from 'class-transformer';

export class LocationDto {
  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;
}

export class UpdateArtistStatusDto {
  @IsOptional()
  @IsEnum(ArtistAvailabilityStatus)
  status?: ArtistAvailabilityStatus;

  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  location?: LocationDto;
}