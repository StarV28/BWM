import { io } from 'socket.io-client';

const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected:', socket.id);

  socket.emit('ping', (response: string) => {
    console.log('Server response:', response);
  });

  socket.emit('join', 'room: A');

  socket.emit('broadcast', 'room: A');
});

socket.on('room.message', (data) => {
  console.log('Room Message:', data);
});

socket.on('disconnect', () => {
  console.log('Disconnected');
});
