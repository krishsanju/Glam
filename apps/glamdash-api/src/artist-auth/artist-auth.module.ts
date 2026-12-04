import { Module } from '@nestjs/common';
import { ArtistAuthService } from './artist-auth.service';
import { ArtistAuthController } from './artist-auth.controller';
import { ArtistsModule } from '../artists/artists.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ArtistJwtStrategy } from './artist-jwt.strategy';

@Module({
  imports: [
    ArtistsModule,
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '60m' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [ArtistAuthController],
  providers: [ArtistAuthService, ArtistJwtStrategy],
})
export class ArtistAuthModule {}