"use client";

import { useEffect, useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput, TextArea } from "@/components/EndpointCard";

/**
 * The change-accommodation body is SMALL. api-v2 reads exactly four keys
 * (parseAccommodationChangeIdentifiers) and prices the change by asking
 * client-api for that passenger's upgrade/downgrade options — it does NOT
 * proxy a pricing-shaped payload. Anything else you send here is ignored.
 */
function buildPayload(
  tripId: string,
  btpId: string,
  newAccommodationOfferingId: string,
  newSeatId: string,
) {
  const offeringId = Number(newAccommodationOfferingId) || 0;
  return {
    trip_id: tripId || "REPLACE-WITH-TRIP-UUID",
    booking_trip_passenger_id: btpId || "REPLACE-WITH-BTP-UUID",
    new_accommodation_offering_id: offeringId,
    // Optional. Must be a UUID when present — a numeric seat id is rejected.
    ...(newSeatId.trim() ? { new_seat_id: newSeatId.trim() } : {}),
  };
}

export default function BookingChangeAccommodationPage() {
  const [bookingId, setBookingId] = useState("");
  const [tripId, setTripId] = useState("");
  const [btpId, setBtpId] = useState("");
  const [offeringId, setOfferingId] = useState("");
  const [newSeatId, setNewSeatId] = useState("");
  const [body, setBody] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setBody(
      JSON.stringify(buildPayload(tripId, btpId, offeringId, newSeatId), null, 2),
    );
    setParseError(null);
  }, [tripId, btpId, offeringId, newSeatId]);

  const parseBody = () => {
    try {
      const parsed = JSON.parse(body);
      setParseError(null);
      return { ok: true as const, parsed };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setParseError(msg);
      return { ok: false as const, parsed: null };
    }
  };

  const guard = (): { ok: false; status: 0; data: null; error: string } | null => {
    if (!bookingId.trim()) {
      return { ok: false, status: 0, data: null, error: "bookingId is required" };
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Change Accommodation</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          Renamed from <code className="font-mono text-xs">change-cabin-*</code>. The old paths still
          resolve as deprecated aliases, but these cards call the canonical ones.
        </p>
        <p>
          Preview reads the passenger&apos;s{" "}
          <code className="font-mono text-xs">upgrade-downgrade-options</code> from client-api and
          returns <code className="font-mono text-xs">delta</code>,{" "}
          <code className="font-mono text-xs">current_balance</code> and{" "}
          <code className="font-mono text-xs">sufficient</code>. Confirm debits the wallet on an
          upgrade only — a downgrade moves no money.
        </p>
      </div>

      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <Field label="bookingId" hint="Path parameter — the booking being changed">
          <TextInput
            value={bookingId}
            onChange={(e) => setBookingId(e.target.value)}
            placeholder="booking UUID"
          />
        </Field>
        <Field label="trip_id" hint="The booking trip leg the passenger sits on">
          <TextInput
            value={tripId}
            onChange={(e) => setTripId(e.target.value)}
            placeholder="trip UUID"
          />
        </Field>
        <Field label="booking_trip_passenger_id" hint="Which passenger is moving">
          <TextInput
            value={btpId}
            onChange={(e) => setBtpId(e.target.value)}
            placeholder="booking_trip_passenger UUID"
          />
        </Field>
        <Field
          label="new_accommodation_offering_id"
          hint="Target Offering id — must appear in the passenger's upgrade-downgrade-options"
        >
          <TextInput
            value={offeringId}
            onChange={(e) => setOfferingId(e.target.value)}
            placeholder="e.g. 12"
          />
        </Field>
        <Field label="new_seat_id (optional)" hint="UUID — omit for unseated Offerings">
          <TextInput
            value={newSeatId}
            onChange={(e) => setNewSeatId(e.target.value)}
            placeholder="seat UUID"
          />
        </Field>
        <Field label="Request body" hint="Editable — sent verbatim">
          <TextArea
            rows={10}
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
        path="/ota/bookings/:bookingId/change-accommodation-preview"
        title="1. Preview accommodation change"
        description="Returns accommodationOfferingId, currentFare, newFare, fareDifference, delta, current_balance, sufficient. No money moves."
        onRun={async () => {
          const bad = guard();
          if (bad) return bad;
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/change-accommodation-preview`,
            body: r.parsed,
            group: "change-accommodation-preview",
          });
        }}
      />

      <EndpointCard
        method="POST"
        path="/ota/bookings/:bookingId/change-accommodation-confirm"
        title="2. Confirm accommodation change"
        description="Atomic: debits the wallet on an upgrade, then proxies to /passenger-actions/accommodation-{upgrade,downgrade}. The wallet movement is reversed if the downstream call fails."
        onRun={async () => {
          const bad = guard();
          if (bad) return bad;
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/change-accommodation-confirm`,
            body: r.parsed,
            group: "change-accommodation-confirm",
          });
        }}
      />

      <EndpointCard
        method="POST"
        path="/ota/bookings/:bookingId/change-cabin-preview"
        title="3. Deprecated alias still resolves"
        description="Same handler, pre-rename path. Kept so partners integrated against it keep working — this card exists to prove the alias is still routed."
        onRun={async () => {
          const bad = guard();
          if (bad) return bad;
          const r = parseBody();
          if (!r.ok) return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          return await apiCall({
            method: "POST",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/change-cabin-preview`,
            body: r.parsed,
            group: "change-cabin-preview-deprecated",
          });
        }}
      />
    </div>
  );
}
