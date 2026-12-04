import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class NotificationsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationsGateway.name);
  private artistSocketMap = new Map<string, string>();
  private userSocketMap = new Map<string, string>();

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway Initialized');
  }

  async handleConnection(client: Socket, ...args: any[]) {
    try {
      const token = client.handshake.auth.token;
      if (!token) {
        throw new Error('Authentication token not provided');
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const id = payload.sub;
      const clientType = client.handshake.query.clientType;

      if (clientType === 'user') {
        this.userSocketMap.set(id, client.id);
        this.logger.log(`User connected: ${id}, socket: ${client.id}`);
      } else {
        // Default to artist for backward compatibility
        this.artistSocketMap.set(id, client.id);
        this.logger.log(`Artist connected: ${id}, socket: ${client.id}`);
      }
    } catch (error) {
      this.logger.error(`Connection failed: ${error.message}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    // Find and remove from artist map
    for (const [artistId, socketId] of this.artistSocketMap.entries()) {
      if (socketId === client.id) {
        this.artistSocketMap.delete(artistId);
        this.logger.log(`Artist disconnected: ${artistId}`);
        return;
      }
    }

    // Find and remove from user map
    for (const [userId, socketId] of this.userSocketMap.entries()) {
      if (socketId === client.id) {
        this.userSocketMap.delete(userId);
        this.logger.log(`User disconnected: ${userId}`);
        return;
      }
    }
  }

  sendNotificationToArtist(artistId: string, event: string, data: any) {
    const socketId = this.artistSocketMap.get(artistId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
      this.logger.log(`Sent event '${event}' to artist ${artistId}`);
    } else {
      this.logger.warn(
        `Could not send notification. Artist ${artistId} not connected.`,
      );
    }
  }

  sendNotificationToUser(userId: string, event: string, data: any) {
    const socketId = this.userSocketMap.get(userId);
    if (socketId) {
      this.server.to(socketId).emit(event, data);
      this.logger.log(`Sent event '${event}' to user ${userId}`);
    } else {
      this.logger.warn(
        `Could not send notification. User ${userId} not connected.`,
      );
    }
  }
}