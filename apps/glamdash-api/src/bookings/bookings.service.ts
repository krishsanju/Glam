import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Booking, BookingStatus } from '@prisma/client';
import { ArtistMatchingService } from '../artist-matching/artist-matching.service';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private artistMatchingService: ArtistMatchingService,
  ) {}

  async createBooking(
    userId: string,
    createBookingDto: CreateBookingDto,
  ): Promise<Booking> {
    const { location } = createBookingDto;

    const booking = await this.prisma.booking.create({
      data: {
        userId,
        status: BookingStatus.PENDING,
        userLatitude: location.latitude,
        userLongitude: location.longitude,
      },
    });

    // Asynchronously trigger the artist matching logic
    // We don't await this so the user's request returns quickly.
    this.artistMatchingService.findAndAssignArtist(booking);

    return booking;
  }
}