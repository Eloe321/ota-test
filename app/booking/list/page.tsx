"use client";

import { useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

export default function BookingListPage() {
  const [query, setQuery] = useState({
    page: "1",
    page_size: "20",
    status: "",
    search_query: "",
    order_by: "-created_at",
  });
  const [detailId, setDetailId] = useState("");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Bookings</h1>

      <EndpointCard
        method="GET"
        path="/ota/bookings"
        title="List bookings"
        description="Paginated list of bookings created by this OTA agency."
        form={
          <>
            <div className="grid grid-cols-2 gap-2">
              <Field label="page">
                <TextInput
                  type="number"
                  min={1}
                  value={query.page}
                  onChange={(e) => setQuery({ ...query, page: e.target.value })}
                />
              </Field>
              <Field label="page_size" hint="max 500">
                <TextInput
                  type="number"
                  min={1}
                  max={500}
                  value={query.page_size}
                  onChange={(e) => setQuery({ ...query, page_size: e.target.value })}
                />
              </Field>
              <Field label="status (optional)" hint="e.g. Confirmed, Pending, Cancelled">
                <TextInput
                  value={query.status}
                  onChange={(e) => setQuery({ ...query, status: e.target.value })}
                  placeholder="leave blank for all"
                />
              </Field>
              <Field label="search_query (optional)">
                <TextInput
                  value={query.search_query}
                  onChange={(e) => setQuery({ ...query, search_query: e.target.value })}
                  placeholder="reference_no, passenger name…"
                />
              </Field>
              <Field label="order_by" hint="+col or -col (e.g. -created_at)">
                <TextInput
                  value={query.order_by}
                  onChange={(e) => setQuery({ ...query, order_by: e.target.value })}
                />
              </Field>
            </div>
          </>
        }
        onRun={async () => {
          const cleaned: Record<string, string> = {};
          for (const [k, v] of Object.entries(query)) {
            if (v !== "" && v != null) cleaned[k] = v;
          }
          return await apiCall({
            method: "GET",
            path: "/bookings",
            query: cleaned,
            group: "booking-list",
          });
        }}
      />

      <EndpointCard
        method="GET"
        path="/ota/bookings/:bookingId"
        title="Booking detail"
        description="Full booking payload by id — trips, passengers, vehicles, payment items, totals."
        form={
          <Field label="bookingId" hint="uuid or numeric id from the list response">
            <TextInput
              value={detailId}
              onChange={(e) => setDetailId(e.target.value)}
              placeholder="paste booking id"
            />
          </Field>
        }
        onRun={async () => {
          if (!detailId.trim()) {
            return {
              ok: false,
              status: 0,
              data: null,
              error: "bookingId is required",
            };
          }
          return await apiCall({
            method: "GET",
            path: `/bookings/${encodeURIComponent(detailId.trim())}`,
            group: "booking-detail",
          });
        }}
      />
    </div>
  );
}
