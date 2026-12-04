import {
  Controller,
  Put,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ArtistsService } from './artists.service';
import { UpdateArtistStatusDto } from './dto/update-artist-status.dto';
import { Prisma } from '@prisma/client';
import { BookingsService } from '../bookings/bookings.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

@Controller('artists')
export class ArtistsController {
  constructor(
    private readonly artistsService: ArtistsService,
    private readonly bookingsService: BookingsService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  @Put('me/status')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async updateStatus(
    @Request() req,
    @Body() updateArtistStatusDto: UpdateArtistStatusDto,
  ) {
    const artistId = req.user.id;
    const { status, location } = updateArtistStatusDto;

    const dataToUpdate: Prisma.ArtistUpdateInput = {};

    if (status) {
      dataToUpdate.availabilityStatus = status;
    }

    if (location) {
      dataToUpdate.latitude = location.latitude;
      dataToUpdate.longitude = location.longitude;

      // If location is updated, check for an active booking and notify user
      const activeBooking =
        await this.bookingsService.findActiveBookingByArtist(artistId);
      if (activeBooking) {
        this.notificationsGateway.sendNotificationToUser(
          activeBooking.userId,
          'artist:location',
          {
            bookingId: activeBooking.id,
            location,
          },
        );
      }
    }

    const updatedArtist = await this.artistsService.update({
      where: { id: artistId },
      data: dataToUpdate,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...result } = updatedArtist;
    return result;
  }
}