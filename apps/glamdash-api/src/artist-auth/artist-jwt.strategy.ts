import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { ArtistsService } from '../artists/artists.service';

@Injectable()
export class ArtistJwtStrategy extends PassportStrategy(Strategy, 'jwt-artist') {
  constructor(
    private readonly configService: ConfigService,
    private readonly artistsService: ArtistsService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; email: string }) {
    const artist = await this.artistsService.findOne({ id: payload.sub });
    // We can choose to return the full artist object, or a subset of it.
    // Passport will attach this to the request object as `req.user`.
    // We remove the password from the artist object before returning.
    if (artist) {
      const { password, ...result } = artist;
      return result;
    }
    return null;
  }
}