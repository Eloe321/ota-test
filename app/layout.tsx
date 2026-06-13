import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ApiKeyBar } from "@/components/ApiKeyBar";
import { ApiConsole } from "@/components/ApiConsole";

export const metadata: Metadata = {
  title: "OTA Test Console",
  description: "Live tester for ayahay OTA endpoints",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <ApiKeyBar />
            <main className="flex-1 px-6 py-6 pb-[50vh]">{children}</main>
          </div>
        </div>
        <ApiConsole />
      </body>
    </html>
  );
}
