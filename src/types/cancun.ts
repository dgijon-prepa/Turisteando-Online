export type PageId = 'inicio' | 'explorar' | 'sobre';

export type PlaceCategory = string;

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  isCreator?: boolean;
}

export interface CancunPlace {
  id: string;
  name: string;
  zone: string;
  category: PlaceCategory;
  description: string;
  recommendedHours: string;
  imageUrl: string;
  createdAt: string;
  reviews: Review[];
}

export interface CreatorProfile {
  id: string;
  initials: string;
  name: string;
  role: string;
  bio: string;
  contribution: string;
  favoritePlaceName: string;
}
