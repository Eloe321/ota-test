"use client";

import { useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

export default function ReferencePage() {
  const [shipId, setShipId] = useState("");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Reference Data</h1>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 space-y-1">
        <p>Both endpoints pull <strong>live snapshot rates</strong> — the same rates a customer would actually pay. Scoped to the OTA agency's assigned routes; only trips with <code className="font-mono text-xs">scheduled_departure</code> from now onwards are considered.</p>
        <p><strong>For cargo/vehicle bookings:</strong> look at <code className="font-mono text-xs">cargo_rates[]</code> in the response. Each entry has a <code className="font-mono text-xs">cargo_class_code</code> — use that as <code className="font-mono text-xs">cargoClassCode</code> in both the pricing and create booking payloads. <code className="font-mono text-xs">cargo_type</code> will be either <code className="font-mono text-xs">rolling</code> (vehicles) or <code className="font-mono text-xs">loose</code> (general freight).</p>
      </div>

      <EndpointCard
        method="GET"
        path="/ota/reference/vessel-rates"
        title="All vessels + rates (agency-wide)"
        description="Every ship reachable through the agency's assigned routes, with its Accommodation Offerings and per-route passenger/cargo/charge rates from the live snapshot."
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/reference/vessel-rates",
            group: "reference-vessel-rates",
          })
        }
      />

      <EndpointCard
        method="GET"
        path="/ota/reference/ships/:shipId/accommodation-offerings"
        title="One ship's Accommodation Offerings + rates"
        description="Accommodation Offerings on a specific ship, with rates for every assigned route that has upcoming trips using this ship. 403 if no such trip exists."
        form={
          <Field label="shipId" hint="Numeric ship ID (from vessel-rates response)">
            <TextInput
              value={shipId}
              onChange={(e) => setShipId(e.target.value)}
              placeholder="e.g. 42"
            />
          </Field>
        }
        onRun={async () => {
          const id = shipId.trim();
          if (!id || Number.isNaN(Number(id))) {
            return { ok: false, status: 0, data: null, error: "shipId must be a number" };
          }
          return await apiCall({
            method: "GET",
            path: `/reference/ships/${id}/accommodation-offerings`,
            group: "reference-ship-accommodation-offerings",
          });
        }}
      />

      <EndpointCard
        method="GET"
        path="/ota/reference/vehicle-types"
        title="Priced vehicle types (per route)"
        description="Vehicle types priced on this agency's assigned routes — one entry per route. Use the returned vehicleTypeId when adding a vehicle to a booking."
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/reference/vehicle-types",
            group: "reference-vehicle-types",
          })
        }
      />

      <EndpointCard
        method="GET"
        path="/ota/reference/cargo-classes"
        title="Priced loose cargo classes (per route)"
        description="Loose cargo classes priced on this agency's assigned routes — one entry per route. Use the returned cargo_class_code as cargoClassCode on pricing and create."
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/reference/cargo-classes",
            group: "reference-cargo-classes",
          })
        }
      />
    </div>
  );
}
