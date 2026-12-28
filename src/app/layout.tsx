import type { Metadata } from "next";
import { BRAND } from "@/lib/config";
import "./globals.css";
export const metadata: Metadata = {
  title: `${BRAND.fullName} — Economy Car Rental in Dubai, Open 24 Hours`,
  description: `${BRAND.arabicName} · ${BRAND.tagline} Economy cars from AED 50/day at Abu Hail, Dubai. ★ ${BRAND.rating} from ${BRAND.reviews} reviews. Book online or on WhatsApp.`,
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-AE"><body>{children}</body></html>;
}
