"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const nav = [
  { section: "Start", items: [{ label: "Overview", href: "/" }] },
  {
    section: "Catalog",
    items: [
      { label: "Routes", href: "/routes" },
      { label: "Trips", href: "/trips" },
      { label: "Reference", href: "/reference" },
    ],
  },
  {
    section: "Booking Flow",
    items: [
      { label: "1. Prepare", href: "/booking/prepare" },
      { label: "2. Pricing", href: "/booking/pricing" },
      { label: "3. Create", href: "/booking/create" },
      { label: "Reservation (Hold)", href: "/booking/reservation" },
      { label: "List Bookings", href: "/booking/list" },
    ],
  },
  {
    section: "Booking Changes",
    items: [
      { label: "Refund Request", href: "/booking/refund" },
      { label: "Rebook (date)", href: "/booking/rebook" },
      { label: "Change Accommodation", href: "/booking/change-accommodation" },
      { label: "Booking Requests", href: "/booking/requests" },
    ],
  },
  {
    section: "Wallet",
    items: [{ label: "Wallet", href: "/wallet" }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-60 shrink-0 border-r bg-white">
      <div className="px-4 py-4">
        <div className="text-sm font-bold">OTA Test Console</div>
        <div className="text-[10px] uppercase tracking-wide text-slate-400">
          ayahay · dev
        </div>
      </div>
      <nav className="flex flex-col gap-4 px-2 pb-6">
        {nav.map((group) => (
          <div key={group.section}>
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {group.section}
            </div>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block rounded-md px-2 py-1.5 text-sm hover:bg-slate-100",
                        active && "bg-slate-900 text-white hover:bg-slate-800",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
