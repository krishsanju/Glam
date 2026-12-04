import { Injectable, Logger } from '@nestjs/common';
import { Booking, BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { PushNotificationService } from '../notifications/push-notification.service';

@Injectable()
export class ArtistMatchingService {
  private readonly logger = new Logger(ArtistMatchingService.name);

  constructor(
    private prisma: PrismaService,
    private notificationsGateway: NotificationsGateway,
    private pushNotificationService: PushNotificationService,
  ) {}

  async findAndAssignArtist(
    booking: Booking,
    excludeArtistIds: string[] = [],
  ): Promise<void> {
    this.logger.log(`Starting artist matching for booking: ${booking.id}`);

    try {
      await this.prisma.$transaction(async (tx) => {
        // If the booking was rejected, reset it to PENDING before finding a new artist.
        if (booking.status === BookingStatus.REJECTED) {
          this.logger.log(
            `Booking ${booking.id} was rejected. Resetting to PENDING to re-assign.`,
          );
          await tx.booking.update({
            where: { id: booking.id },
            data: { status: BookingStatus.PENDING, artistId: null },
          });
        }

        const exclusionClause =
          excludeArtistIds.length > 0
            ? Prisma.sql`AND id NOT IN (${Prisma.join(excludeArtistIds)})`
            : Prisma.empty;

        // Find the closest online artist using a raw query with Haversine formula
        // and lock the row for update to prevent race conditions.
        const result: { id: string; distance: number }[] = await tx.$queryRaw(
          Prisma.sql`
            SELECT
              id,
              6371 * acos(
                cos(radians(${booking.userLatitude}))
                * cos(radians(latitude))
                * cos(radians(longitude) - radians(${booking.userLongitude}))
                + sin(radians(${booking.userLatitude}))
                * sin(radians(latitude))
              ) as distance
            FROM
              "Artist"
            WHERE
              "availabilityStatus" = 'ONLINE' AND latitude IS NOT NULL AND longitude IS NOT NULL
              ${exclusionClause}
            ORDER BY
              distance ASC
            LIMIT 1
            FOR UPDATE SKIP LOCKED;
          `,
        );

        if (result.length > 0) {
          const { id: artistId, distance } = result[0];
          this.logger.log(
            `Found closest artist ${artistId} for booking ${booking.id}. Assigning...`,
          );

          // Assign the artist to the booking
          const updatedBooking = await tx.booking.update({
            where: { id: booking.id },
            data: {
              artistId: artistId,
              status: BookingStatus.ASSIGNED,
            },
            include: { user: true, artist: true }, // Include user and artist for notification payloads
          });

          this.logger.log(
            `Successfully assigned artist ${artistId} to booking ${booking.id}.`,
          );

          // Notify the user that an artist has been assigned
          this.notificationsGateway.sendNotificationToUser(
            updatedBooking.userId,
            'booking:assigned',
            updatedBooking,
          );

          // Calculate mock travel time (average speed: 40 km/h)
          const travelTimeMinutes = Math.round((distance / 40) * 60);

          const artistNotificationPayload = {
            booking: updatedBooking,
            travelTime: `${travelTimeMinutes} min`,
          };

          // Send notifications to artist
          this.notificationsGateway.sendNotificationToArtist(
            artistId,
            'newBooking',
            artistNotificationPayload,
          );
          this.pushNotificationService.send(artistId, artistNotificationPayload);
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