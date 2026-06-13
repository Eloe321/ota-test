"use client";

import { useEffect, useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput, TextArea } from "@/components/EndpointCard";

function buildPayload(passengerIds: string[], faultType: string, remarks: string) {
  return {
    items: passengerIds.map((id) => ({ booking_trip_passenger_id: id })),
    fault_type: faultType,
    ...(remarks ? { passenger_remarks: remarks } : {}),
  };
}

export default function BookingRefundPage() {
  const [bookingId, setBookingId] = useState("");
  const [passengerIdsCsv, setPassengerIdsCsv] = useState("");
  const [faultType, setFaultType] = useState<"passenger_fault" | "no_fault">("passenger_fault");
  const [remarks, setRemarks] = useState("");
  const [body, setBody] = useState("");
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    const passengerIds = passengerIdsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    setBody(JSON.stringify(buildPayload(passengerIds, faultType, remarks), null, 2));
    setParseError(null);
  }, [passengerIdsCsv, faultType, remarks]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Booking · Refund Request</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>
          Queues a refund for staff approval. On approve the booking is cancelled and the agency
          wallet is credited (server forces <code className="font-mono text-xs">refund_method=TA_WALLET</code>).
        </p>
        <p>
          OTA submissions are agency-only — the OTA-KEY identifies the agency and no agent_id is
          required. Server forces <code className="font-mono text-xs">request_type=REFUND</code> and{" "}
          <code className="font-mono text-xs">fault_type=passenger_fault</code> by default; only{" "}
          <code className="font-mono text-xs">no_fault</code> is honoured as an override.
        </p>
      </div>

      {/* template composer */}
      <div className="rounded-lg border bg-white px-4 py-3 space-y-2.5">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
          Template
        </div>
        <Field
          label="booking_trip_passenger_ids"
          hint="Comma-separated booking_trip_passenger ids to refund"
        >
          <TextInput
            value={passengerIdsCsv}
            onChange={(e) => setPassengerIdsCsv(e.target.value)}
            placeholder="btp-uuid-1, btp-uuid-2"
          />
        </Field>
        <Field label="fault_type">
          <select
            value={faultType}
            onChange={(e) => setFaultType(e.target.value as "passenger_fault" | "no_fault")}
            className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-slate-500"
          >
            <option value="passenger_fault">passenger_fault</option>
            <option value="no_fault">no_fault</option>
          </select>
        </Field>
        <Field label="passenger_remarks (optional)">
          <TextInput
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="optional free-form note"
          />
        </Field>
      </div>

      <EndpointCard
        method="POST"
        path="/ota/bookings/:bookingId/refund-request"
        title="Submit refund request"
        description="Creates a passenger_request in PENDING. Approved/rejected later by staff via the dashboard."
        form={
          <>
            <Field label="bookingId" hint="uuid from the bookings list">
              <TextInput
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                placeholder="paste booking id"
              />
            </Field>
            <Field label="Request body (JSON)">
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
          </>
        }
        onRun={async () => {
          if (!bookingId.trim()) {
            return { ok: false, status: 0, data: null, error: "bookingId is required" };
          }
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
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/refund-request`,
            body: parsed,
            group: "booking-refund",
          });
        }}
      />
    </div>
  );
}
