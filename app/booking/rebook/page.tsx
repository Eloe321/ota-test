"use client";

import { useEffect, useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput, TextArea } from "@/components/EndpointCard";

const DRIVER_DETAILS = {
  firstName: "Juan",
  lastName: "dela Cruz",
  sex: "male",
  birthday: "1990-06-15T00:00:00.000Z",
  address: "123 Rizal St, Cebu City",
  nationality: "Filipino",
  mobileNumber: "09171234567",
  email: "juan@example.com",
};

function buildPayload(
  passengerIdsCsv: string,
  cargoIdsCsv: string,
  newTripId: string,
  newOfferingId: string,
) {
  const passengerIds = passengerIdsCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const cargoIds = cargoIdsCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const tripId = newTripId.trim() || "REPLACE-WITH-NEW-TRIP-UUID";
  const offeringId = Number(newOfferingId) || 0;

  // newBookingData must conform to clintApiTA's CreateBookingDto. mainApiTA
  // proxies this body verbatim into /bookings/:id/bulk-rebook-preview, and the
  // DTO validates with forbidNonWhitelisted=true — stub shapes like
  // { tripIds, routeCode } are rejected. routeCode is NOT a field on
  // CreateBookingDto (the route is derived from the tripId UUIDs server-side).
  return {
    passengerIds,
    cargoIds,
    newBookingData: {
      bookingSource: "OTA",
      bookingType: "Single",
      trips: [{ tripType: "departure", sequence: 1, tripId }],
      passengers: [
        {
          ...DRIVER_DETAILS,
          tripAssignments: [
            {
              tripId,
              // Canonical since the Accommodation Offering rename; client-api
              // validates with forbidNonWhitelisted, so `cabinId` is a hard 400.
              accommodationOfferingId: offeringId,
              discountType: "Adult",
            },
          ],
        },
      ],
      vehicles: [],
      looseCargos: [],
      consignee: `${DRIVER_DETAILS.firstName} ${DRIVER_DETAILS.lastName}`,
      payment_method: "TA-WALLET",
    },
  };
}

export default function BookingRebookPage() {
  const [bookingId, setBookingId] = useState("");
  const [passengerIdsCsv, setPassengerIdsCsv] = useState("");
  const [cargoIdsCsv, setCargoIdsCsv] = useState("");
  const [newTripId, setNewTripId] = useState("");
  const [newOfferingId, setNewOfferingId] = useState("");
  const [body, setBody] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setBody(
      JSON.stringify(
        buildPayload(passengerIdsCsv, cargoIdsCsv, newTripId, newOfferingId),
        null,
        2,
      ),
    );
    setParseError(null);
  }, [passengerIdsCsv, cargoIdsCsv, newTripId, newOfferingId]);

  const parseBody = () => {
    try {
      const parsed = JSON.parse(body);
      setParseError(null);
      return { ok: true as const, parsed };
    } catch (e) {
      setParseError(e instanceof Error ? e.message : String(e));
      return { ok: false as const };
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Booking · Rebook (date change)</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          Rebook moves a passenger/cargo to a different trip on the same route + cabin. A rebooking
          fee is always charged on top of any fare delta. Cabin downgrades are floored to 0 — the
          agency absorbs the difference, the wallet is never credited on rebook.
        </p>
        <p>
          <strong>Flow:</strong> 1) Preview to see <code className="font-mono text-xs">delta</code>{" "}
          + <code className="font-mono text-xs">sufficient</code>; 2) if sufficient, Confirm to
          atomically debit the wallet and apply the change. Confirm re-runs preview server-side and
          rejects on insufficient balance.
        </p>
        <p>
          <strong>newBookingData is a full booking payload</strong> (same shape as{" "}
          <code className="font-mono text-xs">POST /ota/bookings</code>) — not a stub. Replace the{" "}
          <code className="font-mono text-xs">REPLACE-WITH-*</code> placeholders, set{" "}
          <code className="font-mono text-xs">accommodationOfferingId</code> from Booking · Prepare, and adjust
          passengers/vehicles/cargos to match the original booking.
        </p>
      </div>

      <div className="rounded-lg border bg-white px-4 py-3 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Shared inputs (used by both preview & confirm)
        </div>
        <Field label="bookingId" hint="uuid from the bookings list">
          <TextInput
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            placeholder="paste booking id"
          />
        </Field>
        <Field
          label="passengerIds"
          hint="Comma-separated booking_trip_passenger ids to rebook"
        >
          <TextInput
            value={passengerIdsCsv}
            onChange={(e) => setPassengerIdsCsv(e.target.value)}
            placeholder="btp-uuid-1, btp-uuid-2"
          />
        </Field>
        <Field label="cargoIds" hint="Comma-separated booking_trip_cargo ids (optional)">
          <TextInput
            value={cargoIdsCsv}
            onChange={(e) => setCargoIdsCsv(e.target.value)}
            placeholder="btc-uuid-1"
          />
        </Field>
        <Field
          label="new tripId"
          hint="UUID of the new departure trip — route is derived server-side"
        >
          <TextInput
            value={newTripId}
            onChange={(e) => setNewTripId(e.target.value)}
            placeholder="new-trip-uuid"
          />
        </Field>
        <Field
          label="new accommodationOfferingId"
          hint="Accommodation Offering on the new trip — cabinId is rejected"
        >
          <TextInput
            value={newOfferingId}
            onChange={(e) => setNewOfferingId(e.target.value)}
            placeholder="e.g. 1"
          />
        </Field>
        <Field label="Request body (JSON, used by both preview & confirm)">
          <TextArea
            rows={28}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setParseError(null);
            }}
          />
        </Field>
        {parseError && (
          <div className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs text-rose-700">
            {parseError}
          </div>
        )}
      </div>

      <EndpointCard
        method="POST"
        path="/ota/bookings/:bookingId/rebook-preview"
        title="1. Preview rebook"
        description="Returns delta (fare + rebook fee), current_balance, sufficient. No wallet movement; safe to call repeatedly."
        onRun={async () => {
          if (!bookingId.trim()) {
            return { ok: false, status: 0, data: null, error: "bookingId is required" };
          }
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/rebook-preview`,
            body: r.parsed,
            group: "rebook-preview",
          });
        }}
      />

      <EndpointCard
        method="POST"
        path="/ota/bookings/:bookingId/rebook-confirm"
        title="2. Confirm rebook"
        description="Atomic: debits wallet then applies the change downstream. Rolled back if downstream fails."
        onRun={async () => {
          if (!bookingId.trim()) {
            return { ok: false, status: 0, data: null, error: "bookingId is required" };
          }
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/rebook-confirm`,
            body: r.parsed,
            group: "rebook-confirm",
          });
        }}
      />
    </div>
  );
}
