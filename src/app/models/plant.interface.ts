export interface Plant{
  id:number;
  name:string;
  species?:string
  imageUrl?:string;
  purchaseDate:string;
  waterAmount:number;
  wateringFrequency:number;
  lastWateredAt?: string;
}
