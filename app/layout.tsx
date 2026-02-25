import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Packly — Smart Packing Lists",
  description:
    "Pack smarter. Packly helps you build packing lists, reuse items across trips, and get AI-powered suggestions based on your history.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {user && (
          <header className="border-b border-zinc-200 bg-white px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <Link
              href="/"
              className="text-sm font-semibold text-zinc-900 tracking-tight hover:text-zinc-600 transition shrink-0"
            >
              Packly
            </Link>
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-sm text-zinc-500 truncate hidden sm:block">
                {user.email}
              </span>
              <LogoutButton />
            </div>
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
