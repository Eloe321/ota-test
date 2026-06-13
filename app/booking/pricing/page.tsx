"use client";

import { useEffect, useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextArea } from "@/components/EndpointCard";

// ── template builders ────────────────────────────────────────────────────────

const TRIP_1 = "REPLACE-WITH-TRIP-UUID";
const TRIP_2 = "REPLACE-WITH-RETURN-TRIP-UUID";

function passengerEntry(tripIds: string[]) {
  return {
    index: 0,
    passengerType: "Adult",
    tripAssignments: tripIds.map((tripId) => ({
      tripId,
      cabinId: null,
      accommodationCode: "REPLACE-WITH-CABIN-CODE",
      discountType: "Adult",
    })),
  };
}

function vehicleEntry(tripIds: string[]) {
  return {
    index: 0,
    cargoType: "rolling",
    cargoClassCode: "REPLACE-WITH-CARGO-CLASS-CODE",
    vehicleTypeId: null,
    tripAssignments: tripIds.map((tripId) => ({ tripId })),
  };
}

function looseCargoEntry(tripIds: string[], index: number) {
  return {
    index,
    cargoType: "loose",
    cargoClassCode: "REPLACE-WITH-CARGO-CLASS-CODE",
    weight: 100,
    quantity: 1,
    volume: null,
    declaredValue: null,
    tripAssignments: tripIds.map((tripId) => ({ tripId })),
  };
}

type TripMode = "one-way" | "round-trip";
type CargoMode = "none" | "vehicle" | "loose" | "both";

function buildPayload(
  tripMode: TripMode,
  withPassengers: boolean,
  cargoMode: CargoMode,
) {
  const tripIds = tripMode === "round-trip" ? [TRIP_1, TRIP_2] : [TRIP_1];
  const routeCode =
    tripMode === "round-trip"
      ? "REPLACE-WITH-OUTBOUND-ROUTE-CODE"
      : "REPLACE-WITH-ROUTE-CODE";

  const passengers = withPassengers ? [passengerEntry(tripIds)] : [];

  const cargos: object[] = [];
  if (cargoMode === "vehicle" || cargoMode === "both") {
    cargos.push(vehicleEntry(tripIds));
  }
  if (cargoMode === "loose" || cargoMode === "both") {
    cargos.push(looseCargoEntry(tripIds, cargos.length));
  }

  return { routeCode, tripIds, passengers, cargos };
}

// ── toggle button ────────────────────────────────────────────────────────────

function Toggle<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-medium text-slate-500 w-24 shrink-0">{label}</span>
      <div className="flex gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`rounded px-2.5 py-1 text-xs font-medium border transition-colors ${
              value === o.value
                ? "bg-slate-800 text-white border-slate-800"
                : "bg-white text-slate-600 border-slate-300 hover:border-slate-500"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── page ─────────────────────────────────────────────────────────────────────

export default function BookingPricingPage() {
  const [tripMode, setTripMode] = useState<TripMode>("one-way");
  const [withPassengers, setWithPassengers] = useState(true);
  const [cargoMode, setCargoMode] = useState<CargoMode>("none");
  const [body, setBody] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setBody(JSON.stringify(buildPayload(tripMode, withPassengers, cargoMode), null, 2));
    setParseError(null);
  }, [tripMode, withPassengers, cargoMode]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Booking · Pricing</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          Uses <code className="font-mono text-xs">routeCode</code> +{" "}
          <code className="font-mono text-xs">tripIds[]</code> + lightweight objects. Nothing is
          persisted — preview only.
        </p>
        <p>
          Get <code className="font-mono text-xs">routeCode</code> from Routes, trip UUIDs from Trips
          search, <code className="font-mono text-xs">accommodationCode</code> / cabinId from Booking ·
          Prepare, and <code className="font-mono text-xs">cargoClassCode</code> from Reference · Vessel
          Rates → <code className="font-mono text-xs">cargo_rates[].cargo_class_code</code>.
        </p>
      </div>

      {/* template composer */}
      <div className="rounded-lg border bg-white px-4 py-3 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Template
        </div>
        <Toggle
          label="Trip type"
          value={tripMode}
          onChange={setTripMode}
          options={[
            { value: "one-way", label: "One-way" },
            { value: "round-trip", label: "Round-trip" },
          ]}
        />
        <Toggle
          label="Passengers"
          value={withPassengers ? "yes" : "no"}
          onChange={(v) => setWithPassengers(v === "yes")}
          options={[
            { value: "yes", label: "Include" },
            { value: "no", label: "Exclude" },
          ]}
        />
        <Toggle
          label="Cargo"
          value={cargoMode}
          onChange={setCargoMode}
          options={[
            { value: "none", label: "None" },
            { value: "vehicle", label: "Vehicle" },
            { value: "loose", label: "Loose" },
            { value: "both", label: "Both" },
          ]}
        />
      </div>

      <EndpointCard
        method="POST"
        path="/ota/bookings/pricing"
        title="Calculate pricing preview"
        description="Returns baseFare, charges, taxes, and grandTotal for the selected combination. Edit the JSON before running."
        form={
          <>
            <Field label="Request body (JSON)">
              <TextArea
                rows={32}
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
          </>
        }
        onRun={async () => {
          let parsed: unknown;
          try {
            parsed = JSON.parse(body);
            setParseError(null);
          } catch (e) {
            setParseError(e instanceof Error ? e.message : String(e));
            return { ok: false, status: 0, data: null, error: "Invalid JSON" };
          }
          return await apiCall({
            method: "POST",
            path: "/bookings/pricing",
            body: parsed,
            group: "booking-pricing",
          });
        }}
      />
    </div>
  );
}
