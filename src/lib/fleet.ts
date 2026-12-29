// Fleet storage — the /admin Fleet Manager saves overrides to localStorage;
// the public site reads them. NOTE: localStorage is per-browser/device and
// there is no auth yet, so admin edits only show on the device that made
// them. A backend (Supabase) + login is the next step for real sync.
import { CARS, CATEGORIES, type Car, type Category, type CarBody } from "./cars";

export const FLEET_KEY = "infinity-fleet-v1";
const BODIES: CarBody[] = ["hatch", "sedan", "suv", "sport", "van"];

export const slugify = (name: string) =>
  name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "car";

const num = (v: unknown, fallback: number, min = 0, max = 100000) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const str = (v: unknown, fallback: string) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, 120) : fallback;

/** Validate + normalize an unknown value into a Car, or null if unusable. */
export function normalizeCar(raw: unknown): Car | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, "");
  if (!name) return null;
  const category = (CATEGORIES as string[]).includes(r.category as string)
    ? (r.category as Category) : "Economy";
  const body = (BODIES as string[]).includes(r.body as string) ? (r.body as CarBody) : "sedan";
  return {
    id: slugify(str(r.id, name)),
    name,
    category,
    pricePerDay: num(r.pricePerDay, 50, 1),
    seats: Math.round(num(r.seats, 5, 1, 15)),
    bags: Math.round(num(r.bags, 2, 0, 10)),
    transmission: r.transmission === "Manual" ? "Manual" : "Automatic",
    fuel: str(r.fuel, "Petrol"),
    ac: r.ac !== false,
    body,
    color: /^#[0-9a-f]{6}$/i.test(r.color as string) ? (r.color as string) : "#ffb300",
    color2: /^#[0-9a-f]{6}$/i.test(r.color2 as string) ? (r.color2 as string) : "#ff5f00",
    deal: typeof r.deal === "string" && r.deal.trim() ? r.deal.trim().slice(0, 40) : undefined,
    features: Array.isArray(r.features)
      ? r.features.filter((f): f is string => typeof f === "string" && !!f.trim()).slice(0, 8)
      : [],
    mileage: str(r.mileage, "250 km/day included"),
    available: r.available !== false,
    year: str(r.year, "2022+").slice(0, 12),
    photo: typeof r.photo === "string" && /^https:\/\/[^\s]+$/i.test(r.photo.trim())
      ? r.photo.trim().slice(0, 500) : undefined,
  };
}

/** Normalize a list, dropping invalid rows and duplicates (by id, then name). */
export function normalizeFleet(raw: unknown): Car[] | null {
  const list = Array.isArray(raw) ? raw
    : raw && typeof raw === "object" && Array.isArray((raw as { cars?: unknown }).cars)
      ? (raw as { cars: unknown[] }).cars : null;
  if (!list) return null;
  const seenId = new Set<string>(), seenName = new Set<string>(), out: Car[] = [];
  for (const item of list) {
    const car = normalizeCar(item);
    if (!car) continue;
    const nameKey = car.name.toLowerCase();
    if (seenId.has(car.id) || seenName.has(nameKey)) continue; // dedupe
    seenId.add(car.id); seenName.add(nameKey); out.push(car);
  }
  return out.length ? out : null;
}

/** Fleet for display: admin overrides from localStorage, else the real fleet. */
export function loadFleet(): Car[] {
  try {
    const saved = localStorage.getItem(FLEET_KEY);
    if (saved) {
      const fleet = normalizeFleet(JSON.parse(saved));
      if (fleet) {
        // Refresh photo/year from the built-in fleet so 2022+ exact-model
        // photos replace any older saved ones; admin price/availability stay.
        // One-off migration: Land Cruiser old default AED 200 -> AED 500.
        const fresh = new Map(CARS.map((c) => [c.id, c]));
        return fleet.map((c) => { const f = fresh.get(c.id);
          const pricePerDay = c.id === "toyota-land-cruiser" && c.pricePerDay === 200
            ? 500 : c.pricePerDay;
          return f ? { ...c, photo: f.photo, year: f.year, pricePerDay }
            : { ...c, pricePerDay }; });
      }
    }
  } catch { /* fall through to real fleet */ }
  return CARS;
}

export function saveFleet(cars: Car[]) {
  localStorage.setItem(FLEET_KEY, JSON.stringify(cars));
  // Notify other components/tabs on this device.
  window.dispatchEvent(new StorageEvent("storage", { key: FLEET_KEY }));
}

export function resetFleet(): Car[] {
  localStorage.removeItem(FLEET_KEY);
  window.dispatchEvent(new StorageEvent("storage", { key: FLEET_KEY }));
  return CARS;
}
