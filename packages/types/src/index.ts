export enum Role {
  USER = "USER",
  OWNER = "OWNER",
  ADMIN = "ADMIN",
}

export enum SignupRole {
  USER = "USER",
  OWNER = "OWNER",
}

export interface Service {
  id: string;
  name: string;
  durationMin: number;
  priceCents: number;
}

export interface Coiffeur {
  id: string;
  displayName: string;
  salonName: string;
  avatarUrl: string | null;
  address: string;
  phone: string | null;
  contactEmail: string | null;
  priceLevel: number;
  ratingAvg: number;
  reviewCount: number;
  services: Service[];
}

export interface CoiffeursQueryResponse {
  coiffeurs: Coiffeur[];
}

