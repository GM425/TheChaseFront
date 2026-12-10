import { Player } from "./player";

export interface Table {
  id: number;
  name: string;
  playersTotal: number;
  playersComputer: number;
  playersHuman: number;
  playersCurrent: Player[];
}