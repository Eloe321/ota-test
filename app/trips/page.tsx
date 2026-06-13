"use client";

import { useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

export default function TripsPage() {
  const [search, setSearch] = useState({
    origin_code: "BOG",
    destination_code: "PAL",
    passenger_count: 1,
    vehicle_count: 0,
    departure_date: new Date().toISOString().slice(0, 10),
    page: 1,
    sort: "departureDate",
  });

  const [dates, setDates] = useState({
    origin_code: "BOG",
    destination_code: "PAL",
    limit: 30,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Trips</h1>

      <EndpointCard
        method="GET"
        path="/ota/trips"
        title="Search available trips"
        description="Scoped to routes assigned to this OTA. Returns paginated results of matching trips for the given date."
        form={
          <>
            <Field label="origin_code">
              <TextInput
                value={search.origin_code}
                onChange={(e) => setSearch({ ...search, origin_code: e.target.value.toUpperCase() })}
              />
            </Field>
            <Field label="destination_code">
              <TextInput
                value={search.destination_code}
                onChange={(e) => setSearch({ ...search, destination_code: e.target.value.toUpperCase() })}
              />
            </Field>
            <Field label="departure_date" hint="YYYY-MM-DD">
              <TextInput
                type="date"
                value={search.departure_date}
                onChange={(e) => setSearch({ ...search, departure_date: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="passenger_count">
                <TextInput
                  type="number"
                  min={0}
                  value={search.passenger_count}
                  onChange={(e) => setSearch({ ...search, passenger_count: Number(e.target.value) })}
                />
              </Field>
              <Field label="vehicle_count">
                <TextInput
                  type="number"
                  min={0}
                  value={search.vehicle_count}
                  onChange={(e) => setSearch({ ...search, vehicle_count: Number(e.target.value) })}
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="page">
                <TextInput
                  type="number"
                  min={1}
                  value={search.page}
                  onChange={(e) => setSearch({ ...search, page: Number(e.target.value) })}
                />
              </Field>
              <Field label="sort" hint="e.g. departureDate">
                <TextInput
                  value={search.sort}
                  onChange={(e) => setSearch({ ...search, sort: e.target.value })}
                />
              </Field>
            </div>
          </>
        }
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/trips",
            query: search,
            group: "trips",
          })
        }
      />

      <EndpointCard
        method="GET"
        path="/ota/trips/available-dates"
        title="Dates with available trips"
        description="Which days of a month have trips on this route. Useful for date pickers."
        form={
          <>
            <Field label="origin_code">
              <TextInput
                value={dates.origin_code}
                onChange={(e) => setDates({ ...dates, origin_code: e.target.value.toUpperCase() })}
              />
            </Field>
            <Field label="destination_code">
              <TextInput
                value={dates.destination_code}
                onChange={(e) => setDates({ ...dates, destination_code: e.target.value.toUpperCase() })}
              />
            </Field>
            <Field label="limit" hint="max dates to return (default 30)">
              <TextInput
                type="number"
                min={1}
                value={dates.limit}
                onChange={(e) => setDates({ ...dates, limit: Number(e.target.value) })}
              />
            </Field>
          </>
        }
        onRun={async () =>
          await apiCall({
            method: "GET",
            path: "/trips/available-dates",
            query: dates,
            group: "available-dates",
          })
        }
      />
    </div>
  );
}
