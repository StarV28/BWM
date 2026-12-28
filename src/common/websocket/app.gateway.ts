import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway()
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  handleConnection(socket: Socket): void {
    console.log(`Connect with: ${socket.id}`);
  }

  @WebSocketServer()
  server: Server;

  @SubscribeMessage('join')
  async handleJoin(
    @ConnectedSocket() socket: Socket,
    @MessageBody() room: string,
  ): Promise<void> {
    await socket.join(room);

    console.log(`Socket ${socket.id} joined room: ${room}`);
  }

  @SubscribeMessage('broadcast')
  handleBroadcast(@MessageBody() room: string): void {
    console.log('Broadcast requested for:', room);

    this.server.to(room).emit('room.message', {
      message: `Hello ${room}`,
    });
  }

  handleDisconnect(socket: Socket): void {
    console.log(`Disconnect with: ${socket.id}`);
    console.log('Rooms', socket.rooms);
  }
}
