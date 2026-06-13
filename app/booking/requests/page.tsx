"use client";

import { useState } from "react";
import { apiCall } from "@/lib/api-client";
import { EndpointCard, Field, TextInput } from "@/components/EndpointCard";

export default function BookingRequestsPage() {
  const [bookingId, setBookingId] = useState("");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Booking · Passenger Requests</h1>
      <p className="text-sm text-slate-500">
        Lists in-flight + recently-completed passenger_requests for a booking — refunds, rebooks,
        cabin changes. Useful for polling status after a refund-request submission.
      </p>
      <EndpointCard
        method="GET"
        path="/ota/bookings/:bookingId/booking-requests"
        title="List booking requests"
        description="Returns the full request history with status (PENDING, APPROVED, REJECTED, COMPLETED…)."
        form={
          <Field label="bookingId" hint="uuid from the bookings list">
            <TextInput
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              placeholder="paste booking id"
            />
          </Field>
        }
        onRun={async () => {
          if (!bookingId.trim()) {
            return { ok: false, status: 0, data: null, error: "bookingId is required" };
          }
          return await apiCall({
            method: "GET",
            path: `/bookings/${encodeURIComponent(bookingId.trim())}/booking-requests`,
            group: "booking-requests",
          });
        }}
      />
    </div>
  );
}
