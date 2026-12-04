import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ArtistAuthService } from './artist-auth.service';
import { RegisterArtistDto } from './dto/register-artist.dto';
import { LoginArtistDto } from './dto/login-artist.dto';

@Controller('artist/auth')
export class ArtistAuthController {
  constructor(private readonly artistAuthService: ArtistAuthService) {}

  @Post('register')
  async register(@Body() registerArtistDto: RegisterArtistDto) {
    return this.artistAuthService.register(registerArtistDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() loginArtistDto: LoginArtistDto) {
    return this.artistAuthService.login(loginArtistDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout() {
    return this.artistAuthService.logout();
  }
}