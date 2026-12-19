import { CardTypeName } from "./cardTypesList";

export interface Card {
  instanceId: string;
  cardTypeId: number;
  type: CardTypeName;
  image: string;
  value: number;
}
