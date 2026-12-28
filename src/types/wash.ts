// API cavablarının forması — washesController-dəki COLUMNS ilə eyni sahələr.

export type WashStatus = "PENDING" | "ACTIVE" | "BLOCKED";

export interface Wash {
  readonly id: number;
  name: string;
  city: string;
  address: string;
  boxCount: number;
  status: WashStatus;
}

// POST /washes body-si — id-ni DB verir, status default PENDING
export interface CreateWashInput {
  name: string;
  city: string;
  address: string;
  boxCount: number;
  status?: WashStatus;
}

// PATCH /washes/:id body-si — hamısı optional
export type UpdateWashInput = Partial<CreateWashInput>;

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
