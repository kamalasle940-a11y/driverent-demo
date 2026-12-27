import type { Metadata } from "next";
import { BRAND } from "@/lib/config";
import "./globals.css";
export const metadata: Metadata = {
  title: `${BRAND.name} — Car Rental in Kitchener, Toronto & Airports`,
  description: `${BRAND.tagline} Rent economy cars, SUVs, luxury and vans with unlimited kilometres and free cancellation.`,
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-CA"><body>{children}</body></html>;
}
