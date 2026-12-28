// API cavablarının forması — washesRepository-dəki toWash() ilə eyni sahələr.

export type WashStatus = "PENDING" | "ACTIVE" | "BLOCKED";

export interface Wash {
  readonly id: number;
  name: string;
  city: string;
  address: string;
  boxCount: number;
  status: WashStatus;
  amenities: string[]; // M:N — ["vacuum", "card_payment"]
}

// POST /washes body-si — id-ni DB verir, status default PENDING
export interface CreateWashInput {
  name: string;
  city: string;
  address: string;
  boxCount: number;
  status?: WashStatus;
  amenities?: string[]; // imkanların adları — POST bir request ilə cütləri də yaradır
}

// PATCH /washes/:id body-si — hamısı optional. amenities PATCH ilə dəyişmir
export type UpdateWashInput = Partial<Omit<CreateWashInput, "amenities">>;

// GET /washes/:id/stats cavabı
export interface WashStats {
  wash: {
    id: number;
    name: string;
  };
  bookingCount: number;
  activeBookingCount: number;
  revenue: number;
  amenityCount: number;
}
