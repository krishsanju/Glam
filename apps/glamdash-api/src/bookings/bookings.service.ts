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

  private async getAndValidateBooking(
    bookingId: string,
    artistId: string,
    allowedStatuses: BookingStatus[],
  ): Promise<Booking> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${bookingId} not found.`);
    }

    if (booking.artistId !== artistId) {
      throw new ForbiddenException(
        'You are not authorized to perform this action on this booking.',
      );
    }

    if (!allowedStatuses.includes(booking.status)) {
      throw new ForbiddenException(
        `Cannot perform this action. Booking status is '${
          booking.status
        }', but must be one of: ${allowedStatuses.join(', ')}.`,
      );
    }

    return booking;
  }

  async acceptBooking(bookingId: string, artistId: string): Promise<Booking> {
    await this.getAndValidateBooking(bookingId, artistId, [
      BookingStatus.ASSIGNED,
    ]);

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.ACCEPTED },
    });
  }

  async rejectBooking(bookingId: string, artistId: string): Promise<Booking> {
    await this.getAndValidateBooking(bookingId, artistId, [
      BookingStatus.ASSIGNED,
    ]);

    const updatedBooking = await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.REJECTED },
    });

    // Asynchronously find another artist
    this.artistMatchingService.findAndAssignArtist(updatedBooking, [artistId]);

    return updatedBooking;
  }

  async setEnRouteStatus(
    bookingId: string,
    artistId: string,
  ): Promise<Booking> {
    await this.getAndValidateBooking(bookingId, artistId, [
      BookingStatus.ACCEPTED,
    ]);

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.EN_ROUTE },
    });
  }

  async completeBooking(bookingId: string, artistId: string): Promise<Booking> {
    await this.getAndValidateBooking(bookingId, artistId, [
      BookingStatus.ACCEPTED,
      BookingStatus.EN_ROUTE,
    ]);

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.COMPLETED },
    });
  }
}