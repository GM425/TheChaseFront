export interface Card {
  id: number;
  type:
    'Beggar'
    | 'Worker'
    | 'Farmer'
    | 'Merchant'
    | 'Banker'
    | 'Lady'
    | 'Lord'
    | 'Priest'
    | 'Noble'
    | 'Chancellor'
    | 'Serpent'
    | 'Temptress'
    | 'Thief';
  image: string;
  value: number;
}