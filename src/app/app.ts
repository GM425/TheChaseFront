import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { GameSocket } from './services/game-socket';
import { Subscription } from 'rxjs';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Lobby } from './components/lobby/lobby';
import { Game } from './components/game/game';
import { TablesService } from './services/tables-service';
import { Table } from './models/table';
import { Card } from './models/card';
import { DeckType } from './models/decktype';
import { Socket } from 'socket.io-client';
import { CardTypeName } from './models/cardTypesList';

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
  myTurn = false;
  socketId = '';
  deckType = signal<string>('Choose Deck Type Below');
  deck = signal<Card[]>([]);
  availableCards = signal<Card[]>([]);
  //Game Properties local after started
  birch = 100;
  players = 2;
  waitingToPlace = signal<boolean>(false);
  hand = signal<Card[]>([]);
  gameStarted = signal<boolean>(false);
  chaseCardsLaid = [];
  chaseCardsClaimed = [];
  pot = 0;
  handTotalPot = 0;
  tablesOpen = signal<Table[]>([]);
  playersCurrent = signal<[]>([]);
  chosenRoom = '';
  currentPhase = signal<string>('Initial');
  phases = [
    'Buy-In',
    'Bet 1 Draw',
    'Bet 1',
    'Bet 2 Draw',
    'Bet 2',
    'Bet 3 Draw',
    'Bet 3',
    'End Round',
  ];

  private subscriptions = new Subscription();
  constructor(
    public gameSocket: GameSocket,
    public tablesService: TablesService,
  ) {}

  ngOnInit(): void {
    // this.gameSocket.connect();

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
      console.log('check 53 table');
      console.log(data.table);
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

  startGame() {
    if (this.deckType() === 'Choose Deck Type Below') {
      window.alert('Please choose a deck type before starting a game.');
    } else {
      let shuffledDeck = this.shuffleDeck(this.deck());
      this.deck.set(shuffledDeck);
      this.gameStarted.set(true);
      this.drawHand();
      // let index = this.phases.indexOf(this.currentPhase())
      // console.log(index)
      this.currentPhase.set('Buy-In');
      // console.log(this.phases[index]);
    }
  }

  goNextPhaseDraw() {
    let index = this.phases.indexOf(this.currentPhase());
    console.log(index);
    if (this.phases.length === index + 1) {
      console.log(this.phases);
      this.currentPhase.set(this.phases[0]);
      this.clearHand();
      this.drawHand();
      // this.drawCardHold();
    } else {
      this.currentPhase.set(this.phases[index + 1]);
    }
  }

  drawCardHold() {
    this.waitingToPlace.set(true);
  }

  resetDeck() {
    window.alert('function ran');
    console.log('ran');
    const deckTypes: DeckType[] = [
      {
        id: 1,
        name: 'Standard',
        serpent: 1,
        temptress: [2, 1, 0],
        thief: [4, 3, 2, 1, 0, 0, 0],
      },
      {
        id: 2,
        name: 'Den Of Thieves',
        serpent: 0,
        temptress: [0, 0, 0],
        thief: [5, 4, 3, 2, 2, 1, 1],
      },
      {
        id: 3,
        name: 'Just Serpents',
        serpent: 4,
        temptress: [0, 0, 0],
        thief: [0, 0, 0, 0, 0, 0, 0],
      },
      {
        id: 4,
        name: 'Ladies Only',
        serpent: 0,
        temptress: [5, 3, 1],
        thief: [0, 0, 0, 0, 0, 0, 0],
      },
    ];
    const cards: {
      id: number;
      type: CardTypeName;
      image: string;
      value: number;
    }[] = [
      {
        id: 1,
        type: 'Chancellor',
        image: 'images/cards/Chancellor318by445.png',
        value: 10,
      },
      {
        id: 2,
        type: 'Noble',
        image: 'images/cards/Noble318by445.png',
        value: 9,
      },
      {
        id: 3,
        type: 'Priest',
        image: 'images/cards/Priest318by445.png',
        value: 8,
      },
      {
        id: 4,
        type: 'Lord',
        image: 'images/cards/Lord318by445.png',
        value: 7,
      },
      {
        id: 5,
        type: 'Lady',
        image: 'images/cards/Lady318by445.png',
        value: 6,
      },
      {
        id: 6,
        type: 'Banker',
        image: 'images/cards/Banker318by445.png',
        value: 5,
      },
      {
        id: 7,
        type: 'Merchant',
        image: 'images/cards/Merchant318by445.png',
        value: 4,
      },
      {
        id: 8,
        type: 'Farmer',
        image: 'images/cards/Farmer318by445.png',
        value: 3,
      },
      {
        id: 9,
        type: 'Worker',
        image: 'images/cards/Worker318by445.png',
        value: 2,
      },
      {
        id: 10,
        type: 'Beggar',
        image: 'images/cards/Beggar318by445.png',
        value: 1,
      },
      {
        id: 11,
        type: 'Serpent',
        image: 'images/cards/Serpent318by445.png',
        value: 1,
      },
      {
        id: 12,
        type: 'Temptress',
        image: 'images/cards/Temptress318by445v1.png',
        value: 1,
      },
      {
        id: 13,
        type: 'Temptress',
        image: 'images/cards/Temptress318by445v2.png',
        value: 2,
      },
      {
        id: 14,
        type: 'Temptress',
        image: 'images/cards/Temptress318by445v3.png',
        value: 3,
      },
      {
        id: 15,
        type: 'Thief',
        image: 'images/cards/Thief318by445v1.png',
        value: 1,
      },
      {
        id: 16,
        type: 'Thief',
        image: 'images/cards/Thief318by445v3.png',
        value: 3,
      },
      {
        id: 17,
        type: 'Thief',
        image: 'images/cards/Thief318by445v5.png',
        value: 5,
      },
      {
        id: 18,
        type: 'Thief',
        image: 'images/cards/Thief318by445v8.png',
        value: 8,
      },
      {
        id: 19,
        type: 'Thief',
        image: 'images/cards/Thief318by445v10.png',
        value: 10,
      },
      {
        id: 20,
        type: 'Thief',
        image: 'images/cards/Thief318by445v13.png',
        value: 13,
      },
      {
        id: 21,
        type: 'Thief',
        image: 'images/cards/Thief318by445v15.png',
        value: 15,
      },
    ];
    let newDeck: Card[] = [];
    for (let i = 0; i < 10; i++) {
      let counter = 0;
      while (counter < i + 1) {
        counter++;
        let newCard: Card = {
          instanceId: crypto.randomUUID(),
          cardTypeId: cards[i].id,
          type: cards[i].type,
          value: cards[i].value,
          image: cards[i].image,
        };
        newDeck.push(newCard);
      }
    }
    //  for (let i = 10; i < 21; i++) {
    //       deck.push(cards[i]);
    //  }

    //  console.log(this.deckType())
    let chosenType = deckTypes.find((type) => type.name === this.deckType());

    let counter = 0;

    if (chosenType?.serpent && chosenType.serpent !== 0) {
      while (counter < chosenType.serpent) {
        let newCard: Card = {
          instanceId: crypto.randomUUID(),
          cardTypeId: cards[10].id,
          type: cards[10].type,
          value: cards[10].value,
          image: cards[10].image,
        };
        newDeck.push(newCard);
        counter++;
      }
    }

    if (chosenType?.temptress) {
      let deckCounter = 11;
      for (let i = 0; i < 3; i++) {
        if (chosenType.temptress[i] !== 0) {
          let counter = 0;
          while (counter < chosenType.temptress[i]) {
            let newCard: Card = {
              instanceId: crypto.randomUUID(),
              cardTypeId: cards[deckCounter].id,
              type: cards[deckCounter].type,
              value: cards[deckCounter].value,
              image: cards[deckCounter].image,
            };
            newDeck.push(newCard);
            counter++;
          }
        }
        deckCounter++;
      }
    }

    if (chosenType?.thief) {
      let deckCounter = 14;
      for (let i = 0; i < 7; i++) {
        if (chosenType.thief[i] !== 0) {
          let counter = 0;
          while (counter < chosenType.thief[i]) {
            let newCard: Card = {
              instanceId: crypto.randomUUID(),
              cardTypeId: cards[deckCounter].id,
              type: cards[deckCounter].type,
              value: cards[deckCounter].value,
              image: cards[deckCounter].image,
            };
            newDeck.push(newCard);
            counter++;
          }
        }
        deckCounter++;
      }
    }

    // console.log(chosenType)

    console.log(newDeck);
    console.log(newDeck);
    // let shuffledDeck = this.shuffleDeck(newDeck);
    this.deck.set(newDeck);

    // console.log(deck);
  }
  clearHand() {
    this.hand.set([]);
    this.availableCards.set([]);
  }

  shuffleDeck(deck: Card[]) {
    window.alert('shuffle ran');
    let counter = deck.length,
      temp,
      i;

    while (counter) {
      i = Math.floor(Math.random() * counter--);
      temp = deck[counter];
      deck[counter] = deck[i];
      deck[i] = temp;
    }
    return deck;
  }

  changeTypeStandard() {
    window.alert('change set');
    this.deckType.set('Standard');
    this.resetDeck();
  }

  changeTypeDenOfThieves() {
    window.alert('change set');
    this.deckType.set('Den Of Thieves');
    this.resetDeck();
  }

  changeTypeJustSerpents() {
    window.alert('change set');
    this.deckType.set('Just Serpents');
    this.resetDeck();
  }

  changeTypeLadiesOnly() {
    window.alert('change set');
    this.deckType.set('Ladies Only');
    this.resetDeck();
  }

  removeCard(cardId: string): void {
    let cardToPlace = this.availableCards().find((card) => card.instanceId === cardId);

    if (!cardToPlace) return;

    this.availableCards.update((cards) => cards.filter((card) => card.instanceId !== cardId));
  }

  placeCard(cardId: string): void {
    let cardToPlace = this.hand().find((card) => card.instanceId === cardId);

    if (!cardToPlace) return;

    this.availableCards.update((cards) => [...cards, cardToPlace]);
    this.hand.update((cards) => cards.filter((card) => card.instanceId !== cardId));
    this.waitingToPlace.set(false);
    this.drawCard();
    this.goNextPhaseDraw();
  }

  drawHand() {
    window.alert('draw hand ran');
    if (this.deck().length < 3) {
      window.alert("You don't have enough cards remaining to draw a hand");
    } else {
      const currentDeck = this.deck();

      const drawnCards = currentDeck.slice(0, 3);
      const remainingDeck = currentDeck.slice(3);

      this.hand.update((hand) => [...hand, ...drawnCards]);
      this.deck.set(remainingDeck);
      console.log(this.hand());
      console.log(this.deck());
    }
  }

  fold() {
    this.currentPhase.set(this.phases[0]);
    this.clearHand();
    this.drawHand();
  }

  drawCard() {
    window.alert('draw Card ran');
    if (this.deck().length < 3) {
      window.alert("You don't have enough cards remaining to draw a hand");
    } else {
      const currentDeck = this.deck();

      const drawnCards = currentDeck.slice(0, 1);
      const remainingDeck = currentDeck.slice(1);

      this.hand.update((hand) => [...hand, ...drawnCards]);
      this.deck.set(remainingDeck);
      console.log(this.hand());
      console.log(this.deck());
    }
  }

  joinTable(tableId: number): void {
    console.log('join game ran');
    this.gameSocket.joinTable(tableId);
    console.log('this socket id');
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
