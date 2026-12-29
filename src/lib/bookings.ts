// ─────────────────────────────────────────────────────────────
//  BOOKINGS — shared by the public site and /admin.
//
//  A booking is completed fully in-site (no WhatsApp redirect):
//  the customer gets a reference (e.g. INF-ABC123) and the booking
//  is saved with status "Pending" until staff confirm it in /admin.
//
//  Storage is localStorage in THIS browser only — bookings made on a
//  customer's phone do not sync to the admin's device yet. The admin
//  page shows this caveat; a database (e.g. Supabase) is the next step
//  for real cross-device sync. Key kept from the original booking flow
//  so existing bookings on a device carry over (normalized on load).
// ─────────────────────────────────────────────────────────────

export const BOOKINGS_KEY = "infinity-rentacar-bookings";

export type BookingStatus = "Pending" | "Confirmed" | "Cancelled" | "Completed";
export const BOOKING_STATUSES: BookingStatus[] = ["Pending", "Confirmed", "Cancelled", "Completed"];

export interface BookingExtra { id: string; name: string; price: number; per: string; }

export interface Booking {
  ref: string;
  carId: string;
  carName: string;
  pricePerDay: number;
  customerName: string;
  phone: string;
  email: string;
  licence?: string;
  driverAge?: number;
  company?: string;
  whatsappOptIn?: boolean;
  invoiceAddress?: string;
  flightNumber?: string;
  payMethod?: string; // e.g. "Pay at pickup — card" (no card numbers ever collected)
  flexible?: boolean; // Stay flexible cancellation (+AED 20/day)
  mileage?: string; // new: "250 km/day included · extra km AED 0.50/km"; legacy may say "Unlimited km"
  extraKmPrice?: number; // AED per km over 250 km/day, charged at return (new bookings: 0.5)
  protection?: { id: string; name: string; pricePerDay: number; deductible: number };
  delivery?: { km: number; price: number; perKm: number; minimum: number }; // AED 1/km, min AED 50
  pickupLocation: string;
  returnLocation: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  days: number;
  extras: BookingExtra[];
  subtotal: number;
  vat: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
}

const num = (v: unknown, fallback = 0) =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);

/** Accept current bookings and legacy ones (code/location/name/extras as names). */
export function normalizeBooking(raw: unknown): Booking | null {
  if (!raw || typeof raw !== "object") return null;
  const b = raw as Record<string, unknown>;
  const ref = str(b.ref) || str(b.code);
  if (!ref) return null;
  const extrasRaw = Array.isArray(b.extras) ? b.extras : [];
  const extras: BookingExtra[] = extrasRaw.map((e) =>
    typeof e === "string"
      ? { id: e, name: e, price: 0, per: "trip" }
      : {
          id: str((e as Record<string, unknown>)?.id),
          name: str((e as Record<string, unknown>)?.name),
          price: num((e as Record<string, unknown>)?.price),
          per: str((e as Record<string, unknown>)?.per, "trip"),
        }).filter((e) => e.name);
  const total = num(b.total);
  const status = BOOKING_STATUSES.includes(b.status as BookingStatus)
    ? (b.status as BookingStatus) : "Pending";
  return {
    ref: ref.toUpperCase(),
    carId: str(b.carId),
    carName: str(b.carName, "Car"),
    pricePerDay: num(b.pricePerDay),
    customerName: str(b.customerName) || str(b.name),
    phone: str(b.phone),
    email: str(b.email),
    licence: str(b.licence) || undefined,
    driverAge: num(b.driverAge) || undefined,
    company: str(b.company) || undefined,
    whatsappOptIn: b.whatsappOptIn === true,
    invoiceAddress: str(b.invoiceAddress) || undefined,
    flightNumber: str(b.flightNumber) || undefined,
    payMethod: str(b.payMethod) || undefined,
    flexible: b.flexible === true,
    mileage: str(b.mileage) || undefined,
    extraKmPrice: typeof b.extraKmPrice === "number" && Number.isFinite(b.extraKmPrice) ? b.extraKmPrice : undefined,
    delivery: b.delivery && typeof b.delivery === "object" ? {
      km: num((b.delivery as Record<string, unknown>).km),
      price: num((b.delivery as Record<string, unknown>).price),
      perKm: num((b.delivery as Record<string, unknown>).perKm, 1),
      minimum: num((b.delivery as Record<string, unknown>).minimum, 50),
    } : undefined,
    protection: b.protection && typeof b.protection === "object" ? {
      id: str((b.protection as Record<string, unknown>).id),
      name: str((b.protection as Record<string, unknown>).name),
      pricePerDay: num((b.protection as Record<string, unknown>).pricePerDay),
      deductible: num((b.protection as Record<string, unknown>).deductible),
    } : undefined,
    pickupLocation: str(b.pickupLocation) || str(b.location),
    returnLocation: str(b.returnLocation) || str(b.location),
    pickupDate: str(b.pickupDate) || str(b.pickup),
    pickupTime: str(b.pickupTime, "10:00"),
    returnDate: str(b.returnDate) || str(b.ret),
    returnTime: str(b.returnTime, "10:00"),
    days: Math.max(1, num(b.days, 1)),
    extras,
    subtotal: num(b.subtotal, total),
    vat: num(b.vat),
    total,
    status,
    createdAt: str(b.createdAt, new Date().toISOString()),
  };
}

export function loadBookings(): Booking[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed
      .map(normalizeBooking)
      .filter((b): b is Booking => !!b && !seen.has(b.ref) && (seen.add(b.ref), true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export function saveBookings(bookings: Booking[]): Booking[] {
  const sorted = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(sorted)); } catch {}
  return sorted;
}

export function addBooking(booking: Booking): Booking[] {
  return saveBookings([booking, ...loadBookings().filter((b) => b.ref !== booking.ref)]);
}

export function updateBookingStatus(ref: string, status: BookingStatus): Booking[] {
  return saveBookings(loadBookings().map((b) => (b.ref === ref ? { ...b, status } : b)));
}

export function deleteBooking(ref: string): Booking[] {
  return saveBookings(loadBookings().filter((b) => b.ref !== ref));
}

/** Unique-ish reference like INF-7K2QX9, checked against existing bookings. */
export function makeRef(existing: Booking[] = loadBookings()): string {
  const taken = new Set(existing.map((b) => b.ref));
  for (let i = 0; i < 50; i++) {
    const ref = "INF-" + Math.random().toString(36).slice(2, 8).toUpperCase().padEnd(6, "0");
    if (!taken.has(ref)) return ref;
  }
  return "INF-" + Date.now().toString(36).toUpperCase().slice(-6);
}

/** Compare phone numbers by digits, ignoring +, spaces and leading 971/0. */
export function phoneKey(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("971")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d;
}

/** Customer lookup: booking reference + the phone used to book. */
export function findBooking(ref: string, phone: string, bookings = loadBookings()): Booking | null {
  const wantedRef = ref.trim().toUpperCase();
  const wantedPhone = phoneKey(phone);
  if (!wantedRef || wantedPhone.length < 7) return null;
  return bookings.find((b) => b.ref === wantedRef && phoneKey(b.phone) === wantedPhone) ?? null;
}

export function bookingsToCsv(bookings: Booking[]): string {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const head = ["Ref", "Status", "Created", "Customer", "Phone", "Email", "Car", "AED/day",
    "Pickup location", "Pickup", "Return location", "Return", "Days", "Extras",
    "Protection", "Flexible", "Mileage", "Extra km AED/km", "Delivery km", "Delivery AED", "Driver age", "Company", "Flight", "Pay method",
    "Subtotal AED", "VAT AED", "Total AED"];
  const rows = bookings.map((b) => [
    b.ref, b.status, b.createdAt, b.customerName, b.phone, b.email, b.carName, b.pricePerDay,
    b.pickupLocation, `${b.pickupDate} ${b.pickupTime}`, b.returnLocation,
    `${b.returnDate} ${b.returnTime}`, b.days, b.extras.map((e) => e.name).join("; "),
    b.protection ? `${b.protection.name} (${b.protection.pricePerDay}/day, deductible ${b.protection.deductible})` : "",
    b.flexible ? "Yes" : "No", b.mileage ?? "", b.extraKmPrice != null ? b.extraKmPrice.toFixed(2) : "", b.delivery ? b.delivery.km : "", b.delivery ? b.delivery.price.toFixed(2) : "", b.driverAge ?? "", b.company ?? "",
    b.flightNumber ?? "", b.payMethod ?? "",
    b.subtotal.toFixed(2), b.vat.toFixed(2), b.total.toFixed(2),
  ].map(esc).join(","));
  return [head.map(esc).join(","), ...rows].join("\n");
}
