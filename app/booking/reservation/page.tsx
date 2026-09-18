"use client";

import { useState } from "react";
import { apiCall, type ApiClientResult } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

type RunResult = {
  ok: boolean;
  status: number;
  data: unknown;
  error: string | null;
};

function extractToken(result: ApiClientResult): string | null {
  const data = result.data as
    | { data?: { reservation_token?: string }; reservation_token?: string }
    | null;
  return data?.data?.reservation_token ?? data?.reservation_token ?? null;
}

export default function BookingReservationPage() {
  // Shared hold token across the three cards (reserve → read → release).
  const [token, setToken] = useState("");

  // Reserve card inputs
  const [tripIdsRaw, setTripIdsRaw] = useState("");
  const [offeringId, setOfferingId] = useState("");
  const [ttlSeconds, setTtlSeconds] = useState("");
  const [quantity, setQuantity] = useState("1");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Booking · Reservation (Hold-on-Select)</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          When a partner&apos;s customer selects an accommodation, place a short-lived{" "}
          <strong>hold</strong> on the inventory so it isn&apos;t sold out from under them while
          they finish checkout. The lifecycle is:
        </p>
        <p>
          <strong>1. Reserve</strong> a hold at accommodation-select → get a{" "}
          <code className="font-mono text-xs">reservation_token</code> and an{" "}
          <code className="font-mono text-xs">expires_at</code>. <strong>2. Read</strong> the
          hold to inspect its <code className="font-mono text-xs">status</code> and{" "}
          <code className="font-mono text-xs">legs</code>. <strong>3. Release</strong> the hold on
          abandonment, or pass the token to <code className="font-mono text-xs">POST /bookings</code>{" "}
          to confirm. A successful reserve below auto-fills the token into the read/release cards.
        </p>
      </div>

      {/* 1. Reserve a hold ───────────────────────────────────────────────── */}
      <EndpointCard
        method="POST"
        path="/ota/bookings/reserve"
        title="Reserve a hold"
        description="Batch: holds one or more (trip, Accommodation Offering) legs under a single reservation_token, and returns it with expires_at."
        form={
          <>
            <Field label="trip_ids" hint="Comma-separated trip UUIDs; all legs share this offering">
              <TextInput
                value={tripIdsRaw}
                onChange={(e) => setTripIdsRaw(e.target.value)}
                placeholder="b9f269e2-eeca-425e-b672-bf7de07a15b1"
              />
            </Field>
            <Field
              label="accommodation_offering_id"
              hint="Numeric Accommodation Offering id from Booking · Prepare"
            >
              <TextInput
                type="number"
                value={offeringId}
                onChange={(e) => setOfferingId(e.target.value)}
                placeholder="1"
              />
            </Field>
            <Field label="quantity" hint="Number of slots to hold">
              <TextInput
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="1"
              />
            </Field>
          </>
        }
        onRun={async (): Promise<RunResult> => {
          const tripIds = tripIdsRaw.split(",").map((id) => id.trim()).filter(Boolean);
          if (tripIds.length === 0) {
            return { ok: false, status: 0, data: null, error: "at least one trip_id is required" };
          }
          const offering = Number(offeringId);
          if (!Number.isFinite(offering) || offering <= 0) {
            return {
              ok: false,
              status: 0,
              data: null,
              error: "accommodation_offering_id must be a positive number",
            };
          }
          const qty = Number(quantity);
          if (!Number.isFinite(qty) || qty <= 0) {
            return { ok: false, status: 0, data: null, error: "quantity must be a positive number" };
          }
          const body = {
            items: tripIds.map((tripId) => ({
                trip_id: tripId,
                accommodation_offering_id: offering,
                quantity: qty,
              })),
          };
          const result = await apiCall({
            method: "POST",
            path: "/bookings/reserve",
            body,
            group: "reservation",
          });
          if (result.ok) {
            const t = extractToken(result);
            if (t) setToken(t);
          }
          return result;
        }}
      />

      {/* 1b. Single-leg reserve ──────────────────────────────────────────── */}
      <EndpointCard
        method="POST"
        path="/ota/bookings/prepare-reservation"
        title="Reserve a hold (single leg)"
        description="The one-leg form of the card above. api-v2 derives booking_source from the agency (ota vs ta) and forwards its own global_agency_id, so neither can be spoofed from this body."
        form={
          <Field label="ttl_seconds (optional)" hint="Hold lifetime; client-api defaults to 600">
            <TextInput
              type="number"
              value={ttlSeconds}
              onChange={(e) => setTtlSeconds(e.target.value)}
              placeholder="600"
            />
          </Field>
        }
        onRun={async (): Promise<RunResult> => {
          const tripId = tripIdsRaw.split(",").map((id) => id.trim()).find(Boolean);
          if (!tripId) {
            return { ok: false, status: 0, data: null, error: "trip_id is required" };
          }
          const offering = Number(offeringId);
          if (!Number.isFinite(offering) || offering <= 0) {
            return {
              ok: false,
              status: 0,
              data: null,
              error: "accommodation_offering_id must be a positive number",
            };
          }
          const qty = Number(quantity);
          if (!Number.isFinite(qty) || qty <= 0) {
            return { ok: false, status: 0, data: null, error: "quantity must be a positive number" };
          }
          const ttl = Number(ttlSeconds);
          const result = await apiCall({
            method: "POST",
            path: "/bookings/prepare-reservation",
            body: {
              trip_id: tripId,
              accommodation_offering_id: offering,
              quantity: qty,
              ...(Number.isFinite(ttl) && ttl > 0 ? { ttl_seconds: ttl } : {}),
            },
            group: "prepare-reservation-single",
          });
          if (result.ok) {
            const t = extractToken(result);
            if (t) setToken(t);
          }
          return result;
        }}
      />

      {/* 2. Read a reservation ───────────────────────────────────────────── */}
      <EndpointCard
        method="GET"
        path="/ota/bookings/reservation/:token"
        title="Read a reservation"
        description="Returns the hold's reservation_token, expires_at, status, and held legs. Token auto-fills from a successful reserve; override as needed."
        form={
          <>
            <Field label="token" hint="reservation_token from a reserve call">
              <TextInput
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="reservation_token"
              />
            </Field>
          </>
        }
        onRun={async (): Promise<RunResult> => {
          const t = token.trim();
          if (!t) {
            return { ok: false, status: 0, data: null, error: "token is required" };
          }
          return await apiCall({
            method: "GET",
            path: `/bookings/reservation/${t}`,
            group: "reservation",
          });
        }}
      />

      {/* 3. Release a hold ───────────────────────────────────────────────── */}
      <EndpointCard
        method="POST"
        path="/ota/bookings/release-reservation"
        title="Release a hold"
        description="Releases the hold so the inventory returns to the pool. Returns { released, already_finalized }. Token auto-fills from a successful reserve; override as needed."
        form={
          <>
            <Field label="token" hint="reservation_token to release">
              <TextInput
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="reservation_token"
              />
            </Field>
          </>
        }
        onRun={async (): Promise<RunResult> => {
          const t = token.trim();
          if (!t) {
            return { ok: false, status: 0, data: null, error: "token is required" };
          }
          return await apiCall({
            method: "POST",
            path: "/bookings/release-reservation",
            body: { reservation_token: t },
            group: "reservation",
          });
        }}
      />
    </div>
  );
}
