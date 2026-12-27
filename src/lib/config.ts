// ─────────────────────────────────────────────────────────────
//  BRAND CONFIG — change everything about the company here.
//  Swap the name, colours, phone, email and locations and the
//  whole site updates. (Demo placeholder: "DriveRent")
// ─────────────────────────────────────────────────────────────
export const BRAND = {
  name: "DriveRent",
  tagline: "Rent the car. Own the road.",
  phone: "+1 (519) 555-0142",
  email: "bookings@driverent.example",
  currency: "CAD",
  primary: "#ff5f00", // orange
  dark: "#0d0d0f",
  locations: [
    { id: "kitchener", name: "Kitchener Downtown", address: "120 King St W, Kitchener, ON", hours: "Mon–Sun · 7:00 AM – 10:00 PM", tag: "Most popular" },
    { id: "waterloo", name: "Waterloo", address: "55 Erb St E, Waterloo, ON", hours: "Mon–Sat · 8:00 AM – 8:00 PM", tag: "" },
    { id: "toronto", name: "Toronto Downtown", address: "220 Yonge St, Toronto, ON", hours: "Mon–Sun · 6:00 AM – 11:00 PM", tag: "" },
    { id: "pearson", name: "Toronto Pearson Airport (YYZ)", address: "6301 Silver Dart Dr, Mississauga, ON", hours: "24 hours · every day", tag: "Airport" },
    { id: "ykf", name: "Region of Waterloo Airport (YKF)", address: "4881 Fountain St N, Breslau, ON", hours: "Mon–Sun · 7:00 AM – 9:00 PM", tag: "Airport" },
    { id: "guelph", name: "Guelph", address: "80 Wyndham St N, Guelph, ON", hours: "Mon–Sat · 8:00 AM – 7:00 PM", tag: "" },
  ],
};
export const money = (n: number) =>
  n.toLocaleString("en-CA", { style: "currency", currency: BRAND.currency, maximumFractionDigits: n % 1 ? 2 : 0 });
