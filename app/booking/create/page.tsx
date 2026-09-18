"use client";

import { useEffect, useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextArea, TextInput } from "@/components/EndpointCard";

// ── template builders ────────────────────────────────────────────────────────

const TRIP_1 = "REPLACE-WITH-DEPARTURE-TRIP-UUID";
const TRIP_2 = "REPLACE-WITH-RETURN-TRIP-UUID";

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

function passengerEntry(tripIds: string[], offeringId: number) {
  return {
    ...DRIVER_DETAILS,
    tripAssignments: tripIds.map((tripId) => ({
      tripId,
      // Canonical since the Accommodation Offering rename — `cabinId` is dropped.
      accommodationOfferingId: offeringId,
      discountType: "Adult",
    })),
  };
}

function vehicleEntry(tripIds: string[], vehicleTypeId: number, cargoClassCode: string) {
  return {
    plateNumber: "ABC 1234",
    make: "QA Fixture",
    modelName: "Trisikad",
    vehicleTypeId,
    cargoClassCode,
    cargoClassFallbackCode: null,
    tripAssignments: tripIds.map((tripId) => ({ tripId })),
  };
}

function looseCargoEntry(tripIds: string[], cargoClassCode: string) {
  return {
    cargoClassCode,
    cargoClassFallbackCode: null,
    description: "General freight",
    weightValue: 100,
    weightUnit: "KG",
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
  routeCodeRaw: string,
  tripIdsRaw: string,
  offeringIdRaw: string,
  vehicleTypeIdRaw: string,
  cargoClassCodeRaw: string,
  reservationToken: string,
) {
  const isRound = tripMode === "round-trip";
  const typed = tripIdsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const tripIds =
    typed.length > 0 ? typed : isRound ? [TRIP_1, TRIP_2] : [TRIP_1];
  const routeCodes = routeCodeRaw
    .split(",")
    .map((code) => code.trim().toUpperCase())
    .filter(Boolean);
  const routeCode = routeCodes[0] ?? "";
  const offeringId = Number(offeringIdRaw) || 0;
  const vehicleTypeId = Number(vehicleTypeIdRaw) || 0;
  const cargoClassCode = cargoClassCodeRaw.trim();

  const trips = tripIds.map((tripId, i) => ({
    tripType: i === 0 ? "departure" : "return",
    sequence: i + 1,
    tripId,
  }));

  const passengers = withPassengers ? [passengerEntry(tripIds, offeringId)] : [];
  const vehicles =
    cargoMode === "vehicle" || cargoMode === "both"
      ? [vehicleEntry(tripIds, vehicleTypeId, cargoClassCode)]
      : [];
  const looseCargos =
    cargoMode === "loose" || cargoMode === "both"
      ? [looseCargoEntry(tripIds, cargoClassCode)]
      : [];

  return {
    bookingType: isRound ? "Round Trip" : "Single",
    routeCode,
    ...(routeCodes.length > 1 ? { routeCodes } : {}),
    // Required for passenger bookings: confirms the hold taken by
    // POST /bookings/reserve. Omit only for vehicle/cargo-only bookings.
    ...(reservationToken.trim() ? { reservation_token: reservationToken.trim() } : {}),
    trips,
    passengers,
    vehicles,
    looseCargos,
    consignee: "Juan dela Cruz",
    payment_method: "TA-WALLET",
  };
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

export default function BookingCreatePage() {
  const [tripMode, setTripMode] = useState<TripMode>("one-way");
  const [withPassengers, setWithPassengers] = useState(true);
  const [cargoMode, setCargoMode] = useState<CargoMode>("none");
  const [routeCode, setRouteCode] = useState("");
  const [tripIdsRaw, setTripIdsRaw] = useState("");
  const [offeringId, setOfferingId] = useState("");
  const [vehicleTypeId, setVehicleTypeId] = useState("");
  const [cargoClassCode, setCargoClassCode] = useState("");
  const [reservationToken, setReservationToken] = useState("");
  const [body, setBody] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    setBody(
      JSON.stringify(
        buildPayload(
          tripMode,
          withPassengers,
          cargoMode,
          routeCode,
          tripIdsRaw,
          offeringId,
          vehicleTypeId,
          cargoClassCode,
          reservationToken,
        ),
        null,
        2,
      ),
    );
    setParseError(null);
  }, [
    tripMode,
    withPassengers,
    cargoMode,
    routeCode,
    tripIdsRaw,
    offeringId,
    vehicleTypeId,
    cargoClassCode,
    reservationToken,
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Booking · Create</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          Replace all <code className="font-mono text-xs">REPLACE-WITH-*</code> placeholders. Get{" "}
          <code className="font-mono text-xs">routeCode</code> from Routes, trip UUIDs from Trips
          search, <code className="font-mono text-xs">accommodationOfferingId</code> from Booking ·
          Prepare, a <code className="font-mono text-xs">reservation_token</code> from Booking ·
          Reservation, and{" "}
          <code className="font-mono text-xs">cargoClassCode</code> from Reference · Vessel Rates →{" "}
          <code className="font-mono text-xs">cargo_rates[].cargo_class_code</code>.
        </p>
        <p>
          <strong>bookingSource is not needed</strong> — api-v2 sets it server-side.{" "}
          <code className="font-mono text-xs">TA-WALLET</code> deducts from the agency wallet
          immediately.
        </p>
      </div>

      {/* template composer */}
      <div className="rounded-lg border bg-white px-4 py-3 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Template
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Field label="routeCode" hint="Route code from Routes">
            <TextInput value={routeCode} onChange={(e) => setRouteCode(e.target.value)} placeholder="e.g. CON-DAN" />
          </Field>
          <Field label="tripIds" hint="Comma-separated trip UUIDs (departure first)">
            <TextInput value={tripIdsRaw} onChange={(e) => setTripIdsRaw(e.target.value)} placeholder="uuid,uuid" />
          </Field>
          <Field label="accommodationOfferingId" hint="From Booking · Prepare">
            <TextInput value={offeringId} onChange={(e) => setOfferingId(e.target.value)} placeholder="e.g. 1" />
          </Field>
          <Field label="vehicleTypeId" hint="From Reference · Vehicle Types">
            <TextInput value={vehicleTypeId} onChange={(e) => setVehicleTypeId(e.target.value)} placeholder="e.g. 2" />
          </Field>
          <Field label="cargoClassCode" hint="From Reference · Cargo Classes">
            <TextInput value={cargoClassCode} onChange={(e) => setCargoClassCode(e.target.value)} placeholder="e.g. LOOSE_100" />
          </Field>
          <Field label="reservation_token" hint="From Booking · Reservation — required for passengers">
            <TextInput value={reservationToken} onChange={(e) => setReservationToken(e.target.value)} placeholder="hold token UUID" />
          </Field>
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
        path="/ota/bookings"
        title="Create booking"
        description="Persists the booking and deducts the TA wallet. Response includes booking id, reference_no, and grand total."
        form={
          <>
            <Field label="Request body (JSON)">
              <TextArea
                rows={48}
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
            path: "/bookings",
            body: parsed,
            group: "booking-create",
          });
        }}
      />
    </div>
  );
}
