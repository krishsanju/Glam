import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { ArtistsService } from '../artists/artists.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterArtistDto } from './dto/register-artist.dto';
import { LoginArtistDto } from './dto/login-artist.dto';

@Injectable()
export class ArtistAuthService {
  constructor(
    private artistsService: ArtistsService,
    private jwtService: JwtService,
  ) {}

  async register(registerArtistDto: RegisterArtistDto) {
    const existingArtist = await this.artistsService.findOne({ email: registerArtistDto.email });
    if (existingArtist) {
      throw new ConflictException('Email already in use');
    }

    const artist = await this.artistsService.create(registerArtistDto);
    
    // Exclude password from the returned artist object
    const { password, ...result } = artist;
    return result;
  }

  async login(loginArtistDto: LoginArtistDto) {
    const artist = await this.artistsService.findOne({ email: loginArtistDto.email });

    if (!artist) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordMatching = await bcrypt.compare(
      loginArtistDto.password,
      artist.password,
    );

    if (!isPasswordMatching) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: artist.email, sub: artist.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async logout() {
    // For stateless JWT authentication, logout is typically handled on the client-side.
    // The client just needs to discard the token.
    // This endpoint can be used to signal a successful server-side acknowledgement if needed.
    return { message: 'Logged out successfully' };
  }
}