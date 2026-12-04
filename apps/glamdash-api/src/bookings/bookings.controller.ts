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
import { RespondToBookingDto } from './dto/respond-to-booking.dto';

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

  @Post(':id/respond')
  @UseGuards(AuthGuard('jwt-artist'))
  @HttpCode(HttpStatus.OK)
  async respond(
    @Param('id') bookingId: string,
    @Request() req,
    @Body() respondToBookingDto: RespondToBookingDto,
  ) {
    const artistId = req.user.id;
    return this.bookingsService.respondToBooking(
      bookingId,
      artistId,
      respondToBookingDto.status,
    );
  }
}