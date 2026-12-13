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

export interface CoiffeurQueryResponse {
  coiffeur: Coiffeur | null;
}

export enum AppointmentStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
  COMPLETED = "COMPLETED",
}

export interface AppointmentServiceItem {
  id: string;
  serviceId: string;
  name: string;
  durationMin: number;
  priceCents: number;
}

export interface Appointment {
  id: string;
  referenceCode: string;
  coiffeur: Coiffeur;
  services: AppointmentServiceItem[];
  status: AppointmentStatus;
  startTime: string;
  endTime: string;
  totalDurationMin: number;
  totalPriceCents: number;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface CreateAppointmentInput {
  coiffeurId: string;
  serviceIds: string[];
  startTime: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: string;
}

export interface CreateAppointmentResponse {
  createAppointment: Appointment;
}

export interface AppointmentQueryResponse {
  appointment: Appointment | null;
}
