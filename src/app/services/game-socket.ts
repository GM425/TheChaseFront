import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { fromEvent } from 'rxjs';
import { Table } from '../models/table';

@Injectable({
  providedIn: 'root',
})
export class GameSocket {
  roomId = '';

  private socket: Socket = io('http://localhost:3000', {
    autoConnect: false,
  });

  waitingForPlayers$ = fromEvent<string>(this.socket, 'waitingForPlayer');
  gameStarted$ = fromEvent<any>(this.socket, 'gameStarted');
  stateUpdated$ = fromEvent<any>(this.socket, 'stateUpdated');
  errorMsg$ = fromEvent<string>(this.socket, 'errorMsg');

  //Establish the connection
  connect(): void {
    this.socket.connect();
  }

  joinTable(roomId: number): void {
    this.socket.emit('join-table', roomId);
    // this.roomId = roomId;
  }

  playTurn(roomId: string, points: number): void {
    this.socket.emit('playTurn', { roomId, points });
  }

  getSocketId(): string | undefined {
    return this.socket.id;
  }

  onTableJoined(
    callback: (data: { tableId: number; message: string; table: Table }) => void,
  ): void {
    this.socket.on('table-joined', callback);
  }

  onTableUpdated(callback: (data: any) => void): void {
    this.socket.on('table-updated', callback);
  }

  onGameStarted(callback: (data: any) => void): void {
    this.socket.on('game-started', callback);
  }

  disconnect(): void {
    this.socket.disconnect();
  }
}
