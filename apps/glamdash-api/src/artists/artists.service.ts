import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Artist, Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ArtistsService {
  constructor(private prisma: PrismaService) {}

  async findOne(
    artistWhereUniqueInput: Prisma.ArtistWhereUniqueInput,
  ): Promise<Artist | null> {
    return this.prisma.artist.findUnique({
      where: artistWhereUniqueInput,
    });
  }

  async create(data: Prisma.ArtistCreateInput): Promise<Artist> {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(data.password, saltRounds);
    
    const artistData = {
      ...data,
      password: hashedPassword,
    };

    return this.prisma.artist.create({
      data: artistData,
    });
  }

  async update(params: {
    where: Prisma.ArtistWhereUniqueInput;
    data: Prisma.ArtistUpdateInput;
  }): Promise<Artist> {
    const { where, data } = params;
    return this.prisma.artist.update({
      data,
      where,
    });
  }
}