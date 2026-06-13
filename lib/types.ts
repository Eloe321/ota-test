// Type mirrors for OTA endpoints — kept loose to match the loose backend DTOs.

export type SearchTripsQuery = {
  origin_code: string;
  destination_code: string;
  passenger_count: number;
  vehicle_count: number;
  departure_date: string;
  filter_specific_date?: string;
  page?: number;
  sort?: string;
};

export type AvailableDatesQuery = {
  origin_code: string;
  destination_code: string;
  limit?: number;
};

export type WalletPaginationQuery = {
  activity_page?: number;
  activity_page_size?: number;
  deposit_page?: number;
  deposit_page_size?: number;
  deposit_status?:
    | "all"
    | "active"
    | "for_verification"
    | "rejected"
    | "success";
};

export type DepositRequestPayload = {
  amount: number;
  payment_method: string;
  user_reference_number: string;
  proof_url: string;
};

export type WithdrawalRequestPayload = {
  amount: number;
};

// ── Booking changes (refund / rebook / change-cabin) ─────────────────────────
// All POST endpoints under /ota/bookings/:bookingId/* accept loose payloads
// (Record<string, unknown>) on the backend — these types reflect the fields
// the service actually reads, not a strict schema.

export type RefundRequestPayload = {
  items?: Array<{ booking_trip_passenger_id: string; new_seat_id?: string }>;
  passenger_items?: Array<{
    booking_trip_passenger_id: string;
    new_seat_id?: string;
  }>;
  fault_type?: "passenger_fault" | "no_fault";
  passenger_remarks?: string;
};

export type RebookPayload = {
  passengerIds?: string[];
  cargoIds?: string[];
  newBookingData?: Record<string, unknown>;
  // confirm-only:
  delta_amount?: number;
};

export type ChangeCabinPayload = {
  // Pricing-shape keys (proxied to /bookings/pricing):
  routeCode?: string;
  tripIds?: string[];
  passengers?: unknown[];
  cargos?: unknown[];
  // TA-domain hints (consumed by mainApiTA, not proxied to pricing):
  booking_trip_passenger_id: string;
  new_cabin_id: number;
  new_seat_id?: number;
  old_total: number;
};
