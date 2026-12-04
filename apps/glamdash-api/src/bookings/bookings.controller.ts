import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Param,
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

  @Post(':id/complete')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async complete(@Param('id') bookingId: string, @Request() req) {
    const artistId = req.user.id;
    return this.bookingsService.completeBooking(bookingId, artistId);
  }
}