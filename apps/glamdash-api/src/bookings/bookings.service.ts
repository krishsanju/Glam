import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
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

  async respondToBooking(
    bookingId: string,
    artistId: string,
    status: typeof BookingStatus.ACCEPTED | typeof BookingStatus.REJECTED,
  ): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${bookingId} not found.`);
    }

    if (booking.artistId !== artistId || booking.status !== 'ASSIGNED') {
      throw new ForbiddenException(
        'You are not authorized to respond to this booking.',
      );
    }

    if (status === BookingStatus.ACCEPTED) {
      return this.prisma.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.ACCEPTED },
      });
    }

    if (status === BookingStatus.REJECTED) {
      // Reset booking and re-trigger matching, excluding the artist who rejected.
      const updatedBooking = await this.prisma.booking.update({
        where: { id: bookingId },
        data: { status: BookingStatus.PENDING, artistId: null },
      });

      // Asynchronously find another artist
      this.artistMatchingService.findAndAssignArtist(updatedBooking, [artistId]);

      return updatedBooking;
    }
  }
}