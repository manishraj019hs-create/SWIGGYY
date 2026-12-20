import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "CampusDrop — BIT Mesra, Deoghar | Order individually. Deliver together.",
  description:
    "Scheduled consolidated campus food delivery with WalkSync 650m gate coordination and single-use Buddy Pickup passes for BIT Mesra, Deoghar Campus.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${manrope.variable} h-full`}
    >
      <body className="min-h-full bg-[#FAF9F5] text-[#182B26] selection:bg-[#C5F17D] selection:text-[#103E36]">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
