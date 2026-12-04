import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Param,
  Get,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  async create(@Request() req, @Body() createBookingDto: CreateBookingDto) {
    const userId = req.user.id;
    return this.bookingsService.createBooking(userId, createBookingDto);
  }

  @Get('me/active')
  @UseGuards(AuthGuard('jwt'))
  async getActiveBooking(@Request() req) {
    const userId = req.user.id;
    return this.bookingsService.findActiveBookingForUser(userId);
  }

  @Get('artist/me/active')
  @UseGuards(AuthGuard('jwt-artist'))
  async getActiveArtistBooking(@Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.findActiveBookingForArtist(artistId);
  }

  @Post(':id/accept')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async accept(@Param('id') bookingId: string, @Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.acceptBooking(bookingId, artistId);
  }

  @Post(':id/reject')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async reject(@Param('id') bookingId: string, @Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.rejectBooking(bookingId, artistId);
  }

  @Post(':id/en-route')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async setEnRoute(@Param('id') bookingId: string, @Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.setEnRouteStatus(bookingId, artistId);
  }

  @Post(':id/arrive')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async setArrived(@Param('id') bookingId: string, @Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.setArrivedStatus(bookingId, artistId);
  }

  @Post(':id/complete')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async complete(@Param('id') bookingId: string, @Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.completeBooking(bookingId, artistId);
  }
}