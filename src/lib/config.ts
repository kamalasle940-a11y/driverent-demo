// ─────────────────────────────────────────────────────────────
//  BRAND CONFIG — INFINITY RENT A CAR (أنفنتي لتأجير السيارات)
//  Abu Hail, 24th St, Dubai, UAE · Open 24 hours
//  ★ 4.9 from 51 Google reviews · Economy car rental
//
//  NOTE: phone / WhatsApp / email below are PLACEHOLDERS (+971 …)
//  to be replaced with the company's real numbers. Fleet prices
//  in src/lib/cars.ts are realistic demo AED/day rates and must
//  be confirmed with the company before taking real bookings.
// ─────────────────────────────────────────────────────────────
export const BRAND = {
  name: "INFINITY",
  fullName: "INFINITY RENT A CAR",
  arabicName: "أنفنتي لتأجير السيارات",
  tagline: "Dubai economy car rental, open 24 hours.",
  phone: "+971 50 000 0000", // placeholder — replace with real number
  whatsapp: "971500000000", // placeholder — replace with real WhatsApp number
  email: "bookings@infinityrentacar.example", // placeholder
  address: "Abu Hail, 24th St, Dubai, United Arab Emirates",
  hours: "Open 24 hours · every day",
  rating: 4.9,
  reviews: 51,
  currency: "AED",
  currencySymbol: "د.إ",
  vatRate: 0.05, // UAE VAT 5%
  primary: "#ff5f00", // orange
  dark: "#0d0d0f",
  locations: [
    { id: "abu-hail", name: "Abu Hail — Head Office", address: "24th St, Abu Hail, Dubai, UAE", hours: "Open 24 hours · every day", tag: "Head office" },
    { id: "dxb", name: "Dubai Airport (DXB)", address: "Dubai International Airport, Terminal 1 & 3 pickup", hours: "Open 24 hours · every day", tag: "Airport" },
    { id: "deira", name: "Deira", address: "Deira, Dubai, UAE", hours: "Open 24 hours · every day", tag: "" },
    { id: "bur-dubai", name: "Bur Dubai", address: "Bur Dubai, Dubai, UAE", hours: "Open 24 hours · every day", tag: "" },
    { id: "jlt-marina", name: "JLT / Marina", address: "Jumeirah Lake Towers & Dubai Marina, UAE", hours: "Open 24 hours · every day", tag: "" },
    { id: "sharjah", name: "Sharjah", address: "Sharjah, UAE", hours: "Open 24 hours · every day", tag: "" },
  ],
};
export const money = (n: number) =>
  n.toLocaleString("en-AE", { style: "currency", currency: BRAND.currency, maximumFractionDigits: n % 1 ? 2 : 0 });
export const whatsappUrl = (text = "Hello INFINITY RENT A CAR, I would like to rent a car.") =>
  `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
