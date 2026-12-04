import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, ValidateNested } from 'class-validator';

export class LocationDto {
  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;
}

export class CreateBookingDto {
  @ValidateNested()
  @Type(() => LocationDto)
  location: LocationDto;
}