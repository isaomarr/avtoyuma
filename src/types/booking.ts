// API cavablarının forması — bookingsController-dəki COLUMNS ilə eyni sahələr.

export type ServiceType = "EXTERIOR" | "FULL" | "INTERIOR";
export type BookingStatus = "PENDING" | "PAID" | "COMPLETED" | "CANCELLED";

export interface Booking {
  readonly id: number;
  washId: number;
  box: number;
  startsAt: string;
  carPlate: string;
  service: ServiceType;
  price: number;
  status: BookingStatus;
}

// GET /bookings/:id və GET /washes/:id/bookings — rezerv məntəqəsi ilə (JOIN)
export interface BookingWithWash extends Booking {
  wash: {
    id: number;
    name: string;
  };
}

// POST /washes/:id/bookings body-si — washId URL-dən gəlir, status default PENDING
export interface CreateBookingInput {
  box: number;
  startsAt: string;
  carPlate: string;
  service: ServiceType;
  price: number;
}

// PATCH /bookings/:id body-si
export interface UpdateBookingInput {
  status: BookingStatus;
}
