import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Engenharia Viva | Interactive Software Engineering Lab",
  description:
    "Test 10 core software engineering principles live in interactive 3D labs backed by Next.js, PostgreSQL, and real source code.",
  openGraph: {
    title: "Engenharia Viva | Interactive Software Engineering Lab",
    description:
      "Compare systems with and without indexing, caching, idempotency, rate limiting, memoization, load balancing, and queues.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Engenharia Viva | Interactive Software Engineering Lab",
    description:
      "Interactive 3D software engineering labs backed by real API routes and PostgreSQL queries.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-[#000000] text-white`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
