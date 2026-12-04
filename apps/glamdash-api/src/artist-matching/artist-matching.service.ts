import { Injectable, Logger } from '@nestjs/common';
import { Booking, BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ArtistMatchingService {
  private readonly logger = new Logger(ArtistMatchingService.name);

  constructor(private prisma: PrismaService) {}

  async findAndAssignArtist(booking: Booking): Promise<void> {
    this.logger.log(`Starting artist matching for booking: ${booking.id}`);

    try {
      await this.prisma.$transaction(async (tx) => {
        // Find the closest online artist using a raw query with Haversine formula
        // and lock the row for update to prevent race conditions.
        const result: { id: string }[] = await tx.$queryRaw(
          Prisma.sql`
            SELECT
              id
            FROM
              "Artist"
            WHERE
              "availabilityStatus" = 'ONLINE' AND latitude IS NOT NULL AND longitude IS NOT NULL
            ORDER BY
              -- Haversine formula for distance in kilometers
              6371 * acos(
                cos(radians(${booking.userLatitude}))
                * cos(radians(latitude))
                * cos(radians(longitude) - radians(${booking.userLongitude}))
                + sin(radians(${booking.userLatitude}))
                * sin(radians(latitude))
              ) ASC
            LIMIT 1
            FOR UPDATE SKIP LOCKED;
          `,
        );

        if (result.length > 0) {
          const artistId = result[0].id;
          this.logger.log(
            `Found closest artist ${artistId} for booking ${booking.id}. Assigning...`,
          );

          // Assign the artist to the booking
          await tx.booking.update({
            where: { id: booking.id },
            data: {
              artistId: artistId,
              status: BookingStatus.ASSIGNED,
            },
          });

          this.logger.log(
            `Successfully assigned artist ${artistId} to booking ${booking.id}.`,
          );
        } else {
          this.logger.log(
            `No available artists found for booking ${booking.id}. It will remain pending.`,
          );
        }
      });
    } catch (error) {
      this.logger.error(
        `Error during artist matching for booking ${booking.id}:`,
        error,
      );
      // The transaction will be rolled back automatically on error.
      // The booking remains in PENDING state.
    }
  }
}