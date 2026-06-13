"use client";

import { useEffect, useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput, TextArea } from "@/components/EndpointCard";

function buildPayload(
  routeCode: string,
  tripIdsCsv: string,
  newCabinId: string,
  btpId: string,
  newSeatId: string,
  oldTotal: string,
) {
  const tripIds = tripIdsCsv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const cabinId = Number(newCabinId) || 0;

  return {
    // Pricing-shape keys — proxied to /bookings/pricing on clintApiTA:
    routeCode: routeCode || "REPLACE-WITH-ROUTE-CODE",
    tripIds: tripIds.length > 0 ? tripIds : ["REPLACE-WITH-TRIP-UUID"],
    passengers: [
      {
        index: 0,
        passengerType: "Adult",
        tripAssignments: tripIds.map((tripId) => ({
          tripId,
          cabinId,
          discountType: "Adult",
        })),
      },
    ],
    cargos: [],
    // TA-domain hints (NOT proxied to pricing — consumed by mainApiTA only):
    booking_trip_passenger_id: btpId || "REPLACE-WITH-BTP-ID",
    new_cabin_id: cabinId,
    ...(newSeatId.trim() ? { new_seat_id: Number(newSeatId) } : {}),
    old_total: Number(oldTotal) || 0,
  };
}

export default function BookingChangeCabinPage() {
  const [bookingId, setBookingId] = useState("");
  const [routeCode, setRouteCode] = useState("");
  const [tripIdsCsv, setTripIdsCsv] = useState("");
  const [newCabinId, setNewCabinId] = useState("");
  const [btpId, setBtpId] = useState("");
  const [newSeatId, setNewSeatId] = useState("");
  const [oldTotal, setOldTotal] = useState("0");
  const [body, setBody] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setBody(
      JSON.stringify(
        buildPayload(
          routeCode,
          tripIdsCsv,
          newCabinId,
          btpId,
          newSeatId,
          oldTotal,
        ),
        null,
        2,
      ),
    );
    setParseError(null);
  }, [routeCode, tripIdsCsv, newCabinId, btpId, newSeatId, oldTotal]);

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
      <h1 className="text-xl font-bold">Booking · Change Cabin</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          Moves a passenger to a different cabin on the same trip. Upgrades debit the price
          difference from the wallet; downgrades have <strong>no wallet movement</strong> — the
          agency absorbs the difference (no refund issued).
        </p>
        <p>
          <strong>Flow:</strong> 1) Preview to see <code className="font-mono text-xs">delta</code>{" "}
          + <code className="font-mono text-xs">sufficient</code>; 2) if sufficient, Confirm to
          atomically debit the wallet (when upgrading) and apply the change.
        </p>
        <p>
          The new cabin is identified by a single <code className="font-mono text-xs">cabinId</code>{" "}
          from <code className="font-mono text-xs">/reference/ships/:shipId/cabins</code>. mainApiTA
          uses it for pricing and forwards it downstream — no separate accommodation id needed.
        </p>
      </div>

      <div className="rounded-lg border bg-white px-4 py-3 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Template
        </div>
        <Field label="bookingId" hint="uuid from the bookings list">
          <TextInput
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            placeholder="paste booking id"
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="routeCode" hint="e.g. ELN-CRN">
            <TextInput
              value={routeCode}
              onChange={(e) => setRouteCode(e.target.value)}
            />
          </Field>
          <Field label="tripIds" hint="Comma-separated trip UUIDs">
            <TextInput
              value={tripIdsCsv}
              onChange={(e) => setTripIdsCsv(e.target.value)}
            />
          </Field>
        </div>
        <Field
          label="new cabinId"
          hint="cabinId of the NEW cabin, from /reference/ships/:shipId/cabins. Used for both pricing and the downstream cabin change."
        >
          <TextInput
            type="number"
            value={newCabinId}
            onChange={(e) => setNewCabinId(e.target.value)}
          />
        </Field>
        <Field
          label="booking_trip_passenger_id"
          hint="The btp that's changing cabin"
        >
          <TextInput
            value={btpId}
            onChange={(e) => setBtpId(e.target.value)}
            placeholder="btp-uuid"
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="new_seat_id (optional)">
            <TextInput
              type="number"
              value={newSeatId}
              onChange={(e) => setNewSeatId(e.target.value)}
              placeholder="leave blank if cabin has no seats"
            />
          </Field>
          <Field
            label="old_total"
            hint="Current grandTotal for this passenger (for delta calc)"
          >
            <TextInput
              type="number"
              value={oldTotal}
              onChange={(e) => setOldTotal(e.target.value)}
            />
          </Field>
        </div>
        <Field label="Request body (JSON, used by both preview & confirm)">
          <TextArea
            rows={20}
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
        path="/ota/bookings/:bookingId/change-cabin-preview"
        title="1. Preview cabin change"
        description="Calls /bookings/pricing under the hood and returns delta (newTotal - old_total), current_balance, sufficient."
        onRun={async () => {
          if (!bookingId.trim()) {
            return { ok: false, status: 0, data: null, error: "bookingId is required" };
          }
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/change-cabin-preview`,
            body: r.parsed,
            group: "change-cabin-preview",
          });
        }}
      />

      <EndpointCard
        method="POST"
        path="/ota/bookings/:bookingId/change-cabin-confirm"
        title="2. Confirm cabin change"
        description="Atomic: debits wallet on upgrade, then proxies to /passenger-actions/cabin-{upgrade,downgrade}. Rolled back if downstream fails."
        onRun={async () => {
          if (!bookingId.trim()) {
            return { ok: false, status: 0, data: null, error: "bookingId is required" };
          }
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/change-cabin-confirm`,
            body: r.parsed,
            group: "change-cabin-confirm",
          });
        }}
      />
    </div>
  );
}
