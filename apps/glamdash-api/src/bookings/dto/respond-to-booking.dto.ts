import { IsEnum, IsNotEmpty } from 'class-validator';
import { BookingStatus } from '@prisma/client';

export class RespondToBookingDto {
  @IsNotEmpty()
  @IsEnum([BookingStatus.ACCEPTED, BookingStatus.REJECTED])
  status: BookingStatus.ACCEPTED | BookingStatus.REJECTED;
}