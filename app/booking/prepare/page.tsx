"use client";

import { useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

export default function BookingPreparePage() {
  const [departure, setDeparture] = useState("");
  const [returnTrip, setReturnTrip] = useState("");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Booking · Prepare</h1>
      <p className="text-sm text-slate-500">
        Get cabins, rates, and booking metadata for one or more trip UUIDs.
        Copy trip IDs from the Trips search response, then run this to see what
        cabins and pricing classes are available before building the pricing/create payload.
      </p>
      <EndpointCard
        method="GET"
        path="/ota/bookings/prepare"
        title="Prepare booking data"
        description="Returns trip details, available cabins, accommodation codes, and pricing classes needed to construct the booking payload."
        form={
          <>
            <Field
              label="departure"
              hint="Comma-separated trip UUIDs for outbound legs, e.g. uuid1,uuid2"
            >
              <TextInput
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
                placeholder="b9f269e2-eeca-425e-b672-bf7de07a15b1"
              />
            </Field>
            <Field
              label="return (optional)"
              hint="Comma-separated trip UUIDs for return legs"
            >
              <TextInput
                value={returnTrip}
                onChange={(e) => setReturnTrip(e.target.value)}
                placeholder="optional"
              />
            </Field>
          </>
        }
        onRun={async () => {
          if (!departure.trim()) {
            return { ok: false, status: 0, data: null, error: "departure is required (at least one trip UUID)" };
          }
          const query: Record<string, string> = {
            departure: departure.trim(),
          };
          if (returnTrip.trim()) {
            query.return = returnTrip.trim();
          }
          return await apiCall({
            method: "GET",
            path: "/bookings/prepare",
            query,
            group: "booking-prepare",
          });
        }}
      />
    </div>
  );
}
