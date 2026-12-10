import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { GameSocket } from './services/game-socket';
import { Subscription } from 'rxjs';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Lobby } from './components/lobby/lobby';
import { Game } from './components/game/game';
import { TablesService } from './services/tables-service';
import { Table } from './models/table';
import { Socket } from 'socket.io-client';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule, Game],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  // protected readonly title = signal('chase-game-front');
  roomId = '';
  score = 0;
  turnMessage = 'Waiting ...';
  lobbyStatus = '';
  tableJoined = signal(false);
  tableId = 0;
  gameStarted = signal(false);
  myTurn = false;
  socketId = "";

  //Game Properties local after started
  birch = 100;
  players = 2;
  hand = [];
  chaseCardsLaid = [];
  chaseCardsClaimed = [];
  pot = 0;
  handTotalPot = 0;
  tablesOpen = signal<Table[]>([]);
  playersCurrent = signal<[]>([])
  chosenRoom = '';

  private subscriptions = new Subscription();
  constructor(
    public gameSocket: GameSocket,
    public tablesService: TablesService,
  ) {}

  ngOnInit(): void {
    this.gameSocket.connect();

    this.gameSocket.onTableUpdated((data) => {
      this.playersCurrent.set(data.playersCurrent);
    });

    this.gameSocket.onGameStarted((data) => {
      console.log(data.message);
      this.gameStarted.set(true);
    });

    // this.socketId = this.gameSocket.getSocketId()
    this.gameSocket.onTableJoined((data) => {
      this.tableId = data.tableId;
      console.log("check 53 table");
      console.log(data.table)
      this.tableJoined.set(true);
      // if (data.table.playersCurrent.length === data.table.playersTotal){
      //   this.gameStarted.set(true)
      // }
      console.log(data.message);
      console.log(this.tableId);
      console.log(data.tableId);
    });

    this.tablesService.getRoomsOpen().subscribe({
      next: (tables) => {
        console.log(tables);
        this.tablesOpen.set(tables);
        console.log('tables line 62');
        console.log(this.tablesOpen());
      },
      error: (error) => {
        console.error('FAILED TO GET PLAYERS:', error);
      },
    });

    this.subscriptions.add(
      this.gameSocket.waitingForPlayers$.subscribe((msg) => {
        this.lobbyStatus = msg;
      }),
    );

    this.subscriptions.add(
      this.gameSocket.gameStarted$.subscribe((state) => {
        this.gameStarted.set(true);
        this.updateUI(state);
      }),
    );

    this.subscriptions.add(
      this.gameSocket.stateUpdated$.subscribe((state) => {
        this.updateUI(state);
      }),
    );

    this.subscriptions.add(
      this.gameSocket.errorMsg$.subscribe((msg) => {
        alert(msg);
      }),
    );
  }

  joinTable(tableId: number): void {
    console.log('join game ran');
    this.gameSocket.joinTable(tableId);
    console.log("this socket id")
    // console.log(this.gameSocket.getSocketId())
    // if (!this.roomId.trim()) {
    //   console.log();
    //   alert('Please enter a room code!');
    //   return;
    // }
    // this.roomService.getRoomsOpen().subscribe({
    //   next: (rooms) => {
    //     this.roomsOpen.set(rooms);
    //     // this.chosenRoom = this.roomsOpen[0].name;
    //     console.log(rooms);
    //   },
    //   error: (error) => {
    //     console.error('FAILED TO GET PLAYERS:', error);
    //   },
    // });

    // this.gameSocket.joinRoom(this.chosenRoom);
  }

  takeTurn(): void {
    this.gameSocket.playTurn(this.roomId, 10);
  }

  private updateUI(state: any): void {
    this.score = state.score;
    this.myTurn = this.gameSocket.getSocketId === state.turn;

    this.turnMessage = this.myTurn ? 'YOUR TURN!' : "Opponent's Turn...";
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.gameSocket.disconnect();
  }
}
