import type { Metadata } from "next";
import { Anton, DM_Sans, Plus_Jakarta_Sans, Manrope } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const anton = Anton({
  subsets: ["latin"],
  variable: "--font-anton",
  weight: ["400"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700", "800"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["500", "600", "700", "800"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title:
    "Swiggy CampusDrop — BIT Mesra, Deoghar | Good Food. Together. For Less.",
  description:
    "Scheduled consolidated campus food delivery, 650m WalkSync gate timing, Build Your Hostel Feast, and single-use Buddy Pickup passes for BIT Mesra, Deoghar.",
  openGraph: {
    title: "Swiggy CampusDrop — Good Food. Together. For Less.",
    description:
      "Three-sided campus food delivery platform built for Swiggy Food for Thought 2.0 (BIT Mesra, Deoghar): collective drops, WalkSync timing, single-use Buddy QR passes, Rider app, and Operations unit economics.",
    type: "website",
    images: [
      {
        url: "/images/campusdrop-og.png",
        width: 1920,
        height: 1080,
        alt: "Swiggy CampusDrop — BIT Mesra, Deoghar Hero Orbit",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swiggy CampusDrop — Good Food. Together. For Less.",
    description:
      "Order individually. Deliver together. Save collectively. Built for Swiggy Food for Thought 2.0.",
    images: ["/images/campusdrop-og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${dmSans.variable} ${plusJakarta.variable} ${manrope.variable} h-full`}
    >
      <body className="min-h-full bg-[#FFF5DE] text-[#20172E] selection:bg-[#FFCD40] selection:text-[#231937]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
