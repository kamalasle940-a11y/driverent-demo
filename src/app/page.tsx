"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { BRAND, money, whatsappUrl } from "@/lib/config";
import { CARS, CATEGORIES, type Car } from "@/lib/cars";
import { loadFleet, FLEET_KEY } from "@/lib/fleet";
import { loadBookings, addBooking, updateBookingStatus, findBooking, makeRef, BOOKINGS_KEY, type Booking } from "@/lib/bookings";
import CarPhoto from "@/components/CarPhoto";

const today = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return d.toISOString().slice(0, 10); };
const daysBetween = (a: string, b: string) => Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) || 1);
const fmtDate = (d: string) => new Date(d + "T00:00").toLocaleDateString("en-AE", { weekday: "short", day: "numeric", month: "short" });
const round2 = (n: number) => Math.round(n * 100) / 100;

type View = "home" | "results" | "protection" | "addons" | "review" | "confirmed";
type Filter = "recommended" | "hot" | "premium" | "automatic";

const PROTECTION = [
  { id: "none", name: "No protection", price: 0, deductible: 2000, tag: "",
    features: ["Basic third-party insurance included", "You pay up to the AED 2,000 deductible for damage", "No cover for tyres, glass or theft excess"] },
  { id: "basic", name: "Basic protection", price: 25, deductible: 500, tag: "",
    features: ["Damage & theft cover", "Deductible reduced to AED 500", "24/7 roadside assistance"] },
  { id: "smart", name: "Smart protection", price: 45, deductible: 0, tag: "Most popular",
    features: ["Damage & theft cover", "AED 0 deductible — walk away", "Tyre & glass cover included", "24/7 roadside assistance"] },
] as const;

const ADDONS = [
  { id: "driver", name: "Additional driver", desc: "Share the driving, fully insured. Licence shown at pickup.", price: 15, per: "day" },
  { id: "fuel", name: "Prepaid fuel", desc: "Full tank now, return it empty — skip the petrol station.", price: 150, per: "trip" },
  { id: "tire-glass", name: "Tyre & glass cover", desc: "Punctures, cracked windscreen and mirrors covered.", price: 20, per: "day" },
  { id: "child", name: "Child seat", desc: "Infant, toddler or booster — fitted before pickup.", price: 25, per: "day" },
  { id: "delivery", name: "Delivery to you", desc: "We bring the car to your hotel or home anywhere in the UAE. AED 1 per km, minimum AED 50 — charges may apply.", price: 50, per: "trip" },
] as const;

const EXTRA_KM_PRICE = 0.5; // AED per extra km beyond 250 km/day, charged at return
const MILEAGE_LABEL = "250 km/day included · extra km AED 0.50/km";
const FLEXIBLE_PRICE = 20; // AED/day flat, Stay flexible cancellation
const DELIVERY_PER_KM = 1; // AED per km for delivery anywhere in the UAE
const DELIVERY_MIN = 50; // AED minimum delivery charge
const deliveryFee = (km: number) => Math.max(DELIVERY_MIN, round2(km * DELIVERY_PER_KM));
const badgeFor = (car: Car): string | null =>
  ["nissan-sunny", "hyundai-elantra", "kia-picanto"].includes(car.id) ? "TOP PICK"
  : car.category === "VIP" || car.category === "Luxury" ? "HIGHLY RATED" : null;

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [location, setLocation] = useState(BRAND.locations[0].id);
  const [returnLocation, setReturnLocation] = useState(BRAND.locations[0].id);
  const [diffReturn, setDiffReturn] = useState(false);
  const [pickup, setPickup] = useState(today(1));
  const [ret, setRet] = useState(today(4));
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [driverAge, setDriverAge] = useState(25);
  const [filter, setFilter] = useState<Filter>("recommended");
  const [cars, setCars] = useState<Car[]>(CARS);
  const [selected, setSelected] = useState<Car | null>(null);
  const [flexible, setFlexible] = useState(false);
  const [protectionId, setProtectionId] = useState<string>("smart");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [deliveryKm, setDeliveryKm] = useState<string>("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showBookings, setShowBookings] = useState(false);
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const days = daysBetween(pickup, ret);
  const locName = BRAND.locations.find((l) => l.id === location)?.name ?? "";
  const retLocName = diffReturn ? (BRAND.locations.find((l) => l.id === returnLocation)?.name ?? locName) : locName;
  const protection = PROTECTION.find((p) => p.id === protectionId) ?? PROTECTION[0];
  const chosenAddons = ADDONS.filter((a) => addonIds.includes(a.id));
  const deliveryOn = addonIds.includes("delivery");
  const deliveryKmNum = Number(deliveryKm);
  const deliveryKmValid = Number.isFinite(deliveryKmNum) && deliveryKmNum > 0;
  const deliveryPrice = deliveryFee(deliveryKmValid ? deliveryKmNum : 0);
  const addonAmount = (a: (typeof ADDONS)[number]) =>
    a.id === "delivery" ? deliveryPrice : a.per === "day" ? a.price * days : a.price;

  useEffect(() => {
    setBookings(loadBookings());
    const on = (e: StorageEvent) => { if (e.key === BOOKINGS_KEY || e.key === null) setBookings(loadBookings()); };
    window.addEventListener("storage", on); return () => window.removeEventListener("storage", on);
  }, []);
  useEffect(() => {
    setCars(loadFleet());
    const on = (e: StorageEvent) => { if (e.key === FLEET_KEY || e.key === null) setCars(loadFleet()); };
    window.addEventListener("storage", on); return () => window.removeEventListener("storage", on);
  }, []);

  const go = (v: View) => { setView(v); requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth" })); };

  const results = useMemo(() => {
    let list = [...cars];
    if (filter === "hot") list = list.filter((c) => c.deal || badgeFor(c));
    if (filter === "premium") list = list.filter((c) => ["SUV", "Luxury", "VIP"].includes(c.category));
    if (filter === "automatic") list = list.filter((c) => c.transmission === "Automatic");
    return list.sort((a, b) =>
      Number(b.available) - Number(a.available) ||
      (filter === "premium" ? b.pricePerDay - a.pricePerDay : a.pricePerDay - b.pricePerDay));
  }, [cars, filter]);

  const availableCars = cars.filter((c) => c.available);
  const fromPrice = Math.min(...(availableCars.length ? availableCars : cars).map((c) => c.pricePerDay));
  const heroCar = cars.find((c) => c.id === "toyota-land-cruiser") ?? cars[cars.length - 1];

  // Totals for the selected car (used from the options panel onwards).
  const carTotal = selected ? selected.pricePerDay * days : 0;
  const flexTotal = selected && flexible ? FLEXIBLE_PRICE * days : 0;
  const protectionTotal = protection.price * days;
  const addonsTotal = chosenAddons.reduce((s, a) => s + addonAmount(a), 0);
  const subtotal = carTotal + flexTotal + protectionTotal + addonsTotal;
  const vat = subtotal * BRAND.vatRate;
  const total = subtotal + vat;

  const summaryBar = (
    <div className="flow-summary">
      <div className="flow-summary-main">
        <strong>{locName}</strong>
        <span>{fmtDate(pickup)} · {pickupTime} → {fmtDate(ret)} · {returnTime} · {days} day{days > 1 ? "s" : ""}</span>
        {diffReturn && <span>Return: {retLocName}</span>}
        <span>Driver age {driverAge}</span>
      </div>
      <button className="btn btn-ghost" onClick={() => go("home")}>✎ Edit search</button>
    </div>
  );

  const overview = selected && (
    <aside className="overview">
      <h3>Booking overview</h3>
      <div className="overview-art"><CarPhoto car={selected} /></div>
      <p><strong>{selected.name}</strong> <span className="cat">{selected.category} · {selected.year}</span><br />
        <small>{selected.seats} seats · {selected.bags} bags · {selected.transmission}</small></p>
      <p className="small">Pickup: {locName}<br />{fmtDate(pickup)} at {pickupTime}<br />
        Return: {retLocName}<br />{fmtDate(ret)} at {returnTime}</p>
      <table><tbody>
        <tr><td>{selected.name} × {days}d</td><td>{money(carTotal)}</td></tr>
        {flexible && <tr><td>Stay flexible × {days}d</td><td>{money(flexTotal)}</td></tr>}
        <tr><td>{protection.name}{protection.price ? ` × ${days}d` : ""}</td><td>{protection.price ? money(protectionTotal) : "Included"}</td></tr>
        {chosenAddons.map((a) => (
          <tr key={a.id}><td>{a.id === "delivery"
            ? <>Delivery to you<br /><small>{deliveryKmValid ? `${deliveryKmNum} km × AED ${DELIVERY_PER_KM}/km` : "Enter distance in add-ons"} · minimum AED {DELIVERY_MIN}</small></>
            : <>{a.name}{a.per === "day" ? ` × ${days}d` : ""}</>}</td>
            <td>{money(addonAmount(a))}</td></tr>))}
        <tr><td>Mileage: 250 km/day included<br /><small>Extra km: AED 0.50/km, charged at return</small></td><td>Included</td></tr>
        <tr><td>VAT (5%)</td><td>{money(round2(vat))}</td></tr>
        <tr className="total"><td>Total</td><td>{money(round2(total))}</td></tr>
      </tbody></table>
      <p className="small">Pay at pickup — card or cash. No payment taken online. Extra km over 250 km/day: AED 0.50/km, charged at return.</p>
    </aside>
  );

  const stepHead = (title: string, back: View) => (
    <div className="flow-head">
      <button className="btn btn-ghost" onClick={() => go(back)}>← Back</button>
      <h2>{title}</h2>
      <div className="flow-head-total"><small>Total for {days} day{days > 1 ? "s" : ""}</small><strong>{money(round2(total))}</strong></div>
    </div>
  );

  return (
    <main ref={topRef}>
      <header className="nav">
        <a className="logo-wrap" href="#top" onClick={(e) => { e.preventDefault(); go("home"); }}>
          <span className="logo">{BRAND.name}<span> RENT A CAR</span></span>
          <span className="logo-ar" lang="ar" dir="rtl">{BRAND.arabicName}</span></a>
        <nav><a href="#classes" onClick={() => go("home")}>Cars</a><a href="#deals" onClick={() => go("home")}>Deals</a>
          <a href="#locations" onClick={() => go("home")}>Locations</a><a href="#faq" onClick={() => go("home")}>FAQ</a></nav>
        <div className="nav-actions">
          <a className="nav-phone" href={`tel:${BRAND.phone.replace(/\s/g, "")}`}>{BRAND.phone}</a>
          <a className="btn btn-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp us</a>
          <button className="btn btn-ghost" onClick={() => setShowBookings(true)}>
            My bookings{bookings.length ? ` (${bookings.length})` : ""}</button>
        </div>
      </header>

      {view === "home" && (<>
        {/* 1 ─ HERO + WHITE SEARCH CARD */}
        <section className="hero" id="top">
          <div className="hero-inner">
            <p className="hero-kicker">Abu Hail, Dubai · Open 24 hours · ★ {BRAND.rating} ({BRAND.reviews} reviews)</p>
            <h1>RENT A CAR.<br /><span className="h1-orange">OWN DUBAI.</span></h1>
            <p className="hero-sub">2022+ models from {money(fromPrice)}/day — economy to Range Rover VIP. Book online in minutes, pay at pickup.</p>
            <form className="search-card" onSubmit={(e) => { e.preventDefault(); go("results"); }}>
              <label className="sc-wide">Pickup &amp; return location
                <select value={location} onChange={(e) => setLocation(e.target.value)}>
                  {BRAND.locations.map((l) => <option key={l.id} value={l.id}>📍 {l.name} — Dubai, UAE</option>)}
                </select></label>
              <label className="sc-toggle">
                <button type="button" role="switch" aria-checked={diffReturn}
                  className={diffReturn ? "switch on" : "switch"} onClick={() => setDiffReturn(!diffReturn)}>
                  <span /></button>
                Different return location</label>
              {diffReturn && (
                <label className="sc-wide">Return location
                  <select value={returnLocation} onChange={(e) => setReturnLocation(e.target.value)}>
                    {BRAND.locations.map((l) => <option key={l.id} value={l.id}>📍 {l.name} — Dubai, UAE</option>)}
                  </select></label>)}
              <div className="sc-grid">
                <label>Pickup date<input type="date" value={pickup} min={today()}
                  onChange={(e) => { setPickup(e.target.value); if (ret < e.target.value) setRet(e.target.value); }} /></label>
                <label>Pickup time<input type="time" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} /></label>
                <label>Return date<input type="date" value={ret} min={pickup} onChange={(e) => setRet(e.target.value)} /></label>
                <label>Return time<input type="time" value={returnTime} onChange={(e) => setReturnTime(e.target.value)} /></label>
                <label>Driver age
                  <select value={driverAge} onChange={(e) => setDriverAge(Number(e.target.value))}>
                    {[21, 22, 23, 24, 25, 30, 35, 40, 50, 60].map((a) => (
                      <option key={a} value={a}>{a}{a === 25 ? "+" : ""} years</option>))}
                  </select></label>
                <button className="btn btn-primary btn-showcars" type="submit">Show cars</button>
              </div>
              <div className="sc-foot">
                <span>{days} day{days > 1 ? "s" : ""} · 250 km/day included · extra km AED 0.50/km · pay at pickup</span>
                <button type="button" className="sc-link" onClick={() => setShowBookings(true)}>View / edit my booking →</button>
              </div>
            </form>
            <div className="trust-badges">
              <span>★ {BRAND.rating} · {BRAND.reviews} Google reviews</span><span>Open 24 hours</span>
              <span>Free delivery · Deira &amp; Abu Hail</span><span>No hidden fees</span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true"><CarPhoto car={heroCar} large />
            <div className="hero-price-tag">{heroCar.name.replace("Toyota ", "")} <strong>{money(heroCar.pricePerDay)}</strong>/day</div></div>
        </section>

        {/* VEHICLE CLASSES */}
        <section className="section classes-section" id="classes">
          <div className="section-head"><div><p className="eyebrow">Vehicle classes</p><h2>Pick your class</h2></div>
            <p className="muted">Every car 2022 or newer</p></div>
          <div className="class-row">
            {CATEGORIES.map((c) => {
              const inClass = cars.filter((x) => x.category === c);
              if (!inClass.length) return null;
              const cheapest = inClass.reduce((a, b) => (a.pricePerDay <= b.pricePerDay ? a : b));
              return (
                <button key={c} className="class-card"
                  onClick={() => { setFilter(c === "Luxury" || c === "VIP" ? "premium" : "recommended"); go("results"); }}>
                  <span className="class-art"><CarPhoto car={cheapest} /></span>
                  <strong>{c}</strong><small>{cheapest.name} · 2022+</small>
                  <span className="class-price">from {money(cheapest.pricePerDay)}<small>/day</small></span>
                </button>);
            })}
          </div>
        </section>

        <section className="section stats-section">
          <div className="stats">
            {[["4.9★", "Google rating"], ["51", "happy reviews"], ["24/7", "open every day"], ["10 min", "average pickup"], [String(fromPrice), "AED/day from"]].map(([n, l]) => (
              <div className="stat" key={l}><strong>{n}</strong><span>{l}</span></div>))}
          </div>
          <h2 className="center">Renting is easy</h2>
          <div className="steps3">
            {[["1", "Show cars", "Pick location, dates and driver age — see real prices instantly."],
              ["2", "Choose protection & extras", "Cover packages and add-ons, all priced upfront. 250 km/day included, extra km AED 0.50/km."],
              ["3", "Book & drive", "Confirm online, pay at pickup by card or cash. Track with your reference."]].map(([n, t, d]) => (
              <div className="step3" key={n}><span className="step-num">{n}</span><h3>{t}</h3><p>{d}</p></div>))}
          </div>
        </section>

        <section className="section deals" id="deals">
          <p className="eyebrow">Offers</p><h2>Deals right now</h2>
          <div className="deal-grid">
            {[["Monthly rental", "Rent by the month and save big on economy cars — ask us on WhatsApp.", "MONTHLY"],
              ["Weekly rental", "Rent 7+ days and the daily price drops automatically.", "Auto-applied"],
              ["Airport delivery", "We deliver to Dubai Airport (DXB) arrivals, 24 hours a day.", "Auto-applied"],
              ["Free delivery in Dubai", "Free car delivery in Deira & Abu Hail on rentals of 3+ days.", "Auto-applied"]].map(([t, d, code]) => (
              <div className="deal" key={t}><h3>{t}</h3><p>{d}</p><span className="code">{code}</span></div>))}
          </div>
        </section>

        <section className="section reviews">
          <h2 className="center">Drivers love Infinity ★ {BRAND.rating}</h2>
          <p className="center muted">{BRAND.reviews} Google reviews · Abu Hail, Dubai</p>
          <div className="review-grid">
            {[["Ahmed", "Deira", "Booked a Sunny, car delivered to Deira in 30 minutes. Clean, cheap, zero hassle."],
              ["Sara", "Abu Hail", "Rented an Elantra for a month. Best price I found in Dubai and the team replies instantly."],
              ["Mohammed", "DXB Airport", "Landed at 2 AM, they were waiting with the car. 24 hours is real. Highly recommended."],
              ["Priya", "Bur Dubai", "No hidden fees, deposit returned fast. The Picanto was perfect for city driving."],
              ["Omar", "Sharjah", "Patrol for a family trip — spotless inside, fair price, easy booking gave peace of mind."],
              ["Fatima", "JLT", "Second time renting. Always on time, cars always clean. My go-to in Dubai now."]].map(([n, a, t]) => (
              <figure className="review" key={n}><div className="stars">★★★★★</div><blockquote>“{t}”</blockquote>
                <figcaption><strong>{n}</strong> · {a}</figcaption></figure>))}
          </div>
        </section>

        <section className="section" id="locations">
          <h2>Locations</h2>
          <div className="loc-grid">
            {BRAND.locations.map((l) => (
              <button className={location === l.id ? "loc on" : "loc"} key={l.id}
                onClick={() => { setLocation(l.id); go("results"); }}>
                {l.tag && <span className="deal-badge">{l.tag}</span>}
                <h3>{l.name}</h3><p>{l.address}</p><small>{l.hours}</small>
              </button>))}
          </div>
        </section>

        <section className="section" id="faq">
          <h2>Frequently asked questions</h2>
          <div className="faq">
            {[["What do I need to rent?", "UAE residents: Emirates ID + valid UAE driving licence. Tourists: passport, visit visa and an international driving permit (or a licence from an approved country). Minimum age is 21 (25 for Luxury)."],
              ["Is insurance included?", "Basic insurance is included in every rental. No protection: AED 2,000 deductible. Basic protection (AED 25/day) reduces it to AED 500, and Smart protection (AED 45/day, most popular) brings it to AED 0 and includes tyre & glass cover."],
              ["Can I drive to other Emirates?", "Yes — drive anywhere in the UAE, including Abu Dhabi and Sharjah. Salik tolls are charged at cost. Oman trips need prior approval."],
              ["What is the fuel policy?", "Same-to-same: return the car with the same fuel level you picked it up with. Or prepay a tank in add-ons and return it empty."],
              ["Can someone else drive?", "Yes, add an Additional Driver in add-ons — they must show their licence at pickup."],
              ["How do I cancel?", "With Stay flexible (+AED 20/day), cancel or change free any time before pickup. Otherwise free cancellation up to 24 hours before pickup from My Bookings or by phone."],
              ["How many kilometres are included?", "250 km/day is included in every rental. Extra kilometres are charged at AED 0.50/km at return."],
              ["Can you deliver the car to me?", "Yes — add Delivery to you in add-ons and enter the delivery distance. We bring the car to your hotel or home anywhere in the UAE for AED 1 per km, minimum AED 50 (charges may apply)."]].map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>))}
          </div>
        </section>
      </>)}

      {/* 2 ─ RESULTS + 3 ─ BOOKING OPTIONS */}
      {view === "results" && (
        <section className="section flow">
          {summaryBar}
          <h2 className="flow-title">Which car do you want to drive?</h2>
          <p className="muted">{results.filter((c) => c.available).length} cars available in {locName} · prices for {days} day{days > 1 ? "s" : ""}, pay at pickup</p>
          <div className="chips">
            {([["recommended", "Recommended"], ["hot", "🔥 Hot offers"], ["premium", "Premium"], ["automatic", "Automatic"]] as [Filter, string][]).map(([id, label]) => (
              <button key={id} className={filter === id ? "chip on" : "chip"} onClick={() => setFilter(id)}>{label}</button>))}
          </div>
          <div className="result-list">
            {results.map((car) => {
              const open = selected?.id === car.id;
              const badge = badgeFor(car);
              return (
                <article key={car.id} className={open ? "result-card open" : car.available ? "result-card" : "result-card unavailable"}>
                  <button className="result-main" disabled={!car.available}
                    onClick={() => { setSelected(open ? null : car); setFlexible(false); }}>
                    <span className="result-art"><CarPhoto car={car} />
                      {badge && <span className="result-badge">{badge}</span>}
                      {!car.available && <span className="result-badge off">Unavailable</span>}</span>
                    <span className="result-info">
                      <small className="result-class">{car.category} · {car.year}</small>
                      <strong>{car.name}</strong>
                      <span className="result-specs">👥 {car.seats} seats · 🧳 {car.bags} bags · ⚙ {car.transmission} · ❄ A/C</span>
                      <span className="result-specs">🛣 250 km/day included · extra km AED 0.50/km · ✓ Insurance included</span>
                      {car.deal && <span className="result-deal">{car.deal}</span>}
                    </span>
                    <span className="result-price">
                      <strong>{money(car.pricePerDay)}<small>/day</small></strong>
                      <small>{money(car.pricePerDay * days)} total · {days} day{days > 1 ? "s" : ""}</small>
                      <span className="result-cta">{car.available ? (open ? "Selected ▴" : "Select ▾") : "Unavailable"}</span>
                    </span>
                  </button>
                  {open && (
                    <div className="options-panel">
                      <h3>Booking options — {car.name}</h3>
                      <div className="option-grid">
                        <button className={!flexible ? "option-card on" : "option-card"} onClick={() => setFlexible(false)}>
                          <strong>Best price</strong><span className="option-price">Included</span>
                          <small>Free cancellation up to 24h before pickup. Pay at pickup.</small></button>
                        <button className={flexible ? "option-card on" : "option-card"} onClick={() => setFlexible(true)}>
                          <strong>Stay flexible</strong><span className="option-price">+{money(FLEXIBLE_PRICE)}/day</span>
                          <small>Cancel or change free any time before pickup — full refund, no questions.</small></button>
                      </div>
                      <h4>Mileage</h4>
                      <div className="option-grid">
                        <div className="option-card on" aria-label="Mileage included">
                          <strong>250 km/day</strong><span className="option-price">Included</span>
                          <small>{days * 250} km included for {days} day{days > 1 ? "s" : ""}. Extra km: <b>AED 0.50 per km</b>, charged at return.</small></div>
                      </div>
                      <div className="flow-btns">
                        <span className="flow-total">{money(round2((car.pricePerDay + (flexible ? FLEXIBLE_PRICE : 0)) * days * (1 + BRAND.vatRate)))} total incl. VAT</span>
                        <button className="btn btn-primary btn-continue" onClick={() => go("protection")}>Continue →</button>
                      </div>
                    </div>)}
                </article>);
            })}
          </div>
          {results.length === 0 && <p className="empty">No cars in this filter — try Recommended.</p>}
        </section>
      )}

      {/* 4 ─ PROTECTION */}
      {view === "protection" && selected && (
        <section className="section flow">
          {summaryBar}
          {stepHead("Choose your protection", "results")}
          <div className="flow-cols">
            <div className="protection-grid">
              {PROTECTION.map((p) => (
                <button key={p.id} className={protectionId === p.id ? "protection-card on" : "protection-card"}
                  onClick={() => setProtectionId(p.id)}>
                  {p.tag && <span className="result-badge">{p.tag}</span>}
                  <strong>{p.name}</strong>
                  <span className="protection-price">{p.price ? `${money(p.price)}/day` : "Free"}</span>
                  <span className="deductible">Deductible: <b>{money(p.deductible)}</b></span>
                  <ul>{p.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
                  <span className="result-cta">{protectionId === p.id ? "✓ Selected" : "Select"}</span>
                </button>))}
            </div>
            {overview}
          </div>
          <div className="flow-btns sticky-continue">
            <span className="flow-total">{money(round2(total))} total</span>
            <button className="btn btn-primary btn-continue" onClick={() => go("addons")}>Continue →</button>
          </div>
        </section>
      )}

      {/* 5 ─ ADD-ONS */}
      {view === "addons" && selected && (
        <section className="section flow">
          {summaryBar}
          {stepHead("Add-ons", "protection")}
          <div className="flow-cols">
            <div className="extras">
              {ADDONS.map((a) => {
                const on = addonIds.includes(a.id);
                return (
                  <div key={a.id} className={on ? "extra on" : "extra"}>
                    <span><strong>{a.name}</strong><small>{a.desc}</small>
                      {a.id === "delivery" && on && (
                        <span className="delivery-km">
                          <label>Delivery distance (km)
                            <input type="number" inputMode="decimal" min="1" step="any" placeholder="e.g. 80"
                              value={deliveryKm} onChange={(e) => setDeliveryKm(e.target.value)} /></label>
                          <small>{deliveryKmValid
                            ? `${deliveryKmNum} km × AED ${DELIVERY_PER_KM}/km = ${money(deliveryKmNum * DELIVERY_PER_KM)}${deliveryKmNum * DELIVERY_PER_KM < DELIVERY_MIN ? ` → minimum ${money(DELIVERY_MIN)} applies` : ""} · delivery ${money(deliveryPrice)}`
                            : `Enter the distance — ${money(DELIVERY_PER_KM)}/km, minimum ${money(DELIVERY_MIN)}.`}</small>
                        </span>)}
                    </span>
                    <b>{a.id === "delivery" ? (on && deliveryKmValid ? money(deliveryPrice) : `AED ${DELIVERY_PER_KM}/km · min ${money(DELIVERY_MIN)}`) : `${money(a.price)}/${a.per}`}</b>
                    <button type="button" role="switch" aria-checked={on} aria-label={a.name}
                      className={on ? "switch on" : "switch"}
                      onClick={() => setAddonIds(on ? addonIds.filter((x) => x !== a.id) : [...addonIds, a.id])}>
                      <span /></button>
                  </div>);
              })}
            </div>
            {overview}
          </div>
          <div className="flow-btns sticky-continue">
            <span className="flow-total">{money(round2(total))} total{deliveryOn && !deliveryKmValid ? " · enter delivery km" : ""}</span>
            <button className="btn btn-primary btn-continue" disabled={deliveryOn && !deliveryKmValid}
              onClick={() => go("review")}>Continue →</button>
          </div>
        </section>
      )}

      {/* 6 ─ REVIEW */}
      {view === "review" && selected && (
        <Review car={selected} days={days} driverAge={driverAge} total={total} subtotal={subtotal} vat={vat}
          overview={overview} summaryBar={summaryBar} head={stepHead("Review your booking", "addons")}
          onBook={(driver) => {
            const extras = [
              ...(flexible ? [{ id: "flexible", name: "Stay flexible", price: FLEXIBLE_PRICE, per: "day" }] : []),
              ...(protection.price ? [{ id: `protection-${protection.id}`, name: protection.name, price: protection.price, per: "day" }] : []),
              ...chosenAddons.map((a) => a.id === "delivery"
                ? { id: a.id, name: `Delivery to you (${deliveryKmNum} km × AED ${DELIVERY_PER_KM}/km, min AED ${DELIVERY_MIN})`, price: deliveryPrice, per: "trip" }
                : { id: a.id, name: a.name, price: a.price, per: a.per }),
            ];
            const b: Booking = {
              ref: makeRef(), carId: selected.id, carName: selected.name, pricePerDay: selected.pricePerDay,
              customerName: `${driver.first} ${driver.last}`.trim(), phone: driver.phone, email: driver.email,
              licence: driver.licence || undefined, driverAge, company: driver.company || undefined,
              whatsappOptIn: driver.whatsapp, invoiceAddress: driver.invoice || undefined,
              flightNumber: driver.flight || undefined, payMethod: driver.payMethod,
              flexible, mileage: MILEAGE_LABEL, extraKmPrice: EXTRA_KM_PRICE,
              protection: { id: protection.id, name: protection.name, pricePerDay: protection.price, deductible: protection.deductible },
              delivery: deliveryOn ? { km: deliveryKmNum, price: deliveryPrice, perKm: DELIVERY_PER_KM, minimum: DELIVERY_MIN } : undefined,
              pickupLocation: locName, returnLocation: retLocName,
              pickupDate: pickup, pickupTime, returnDate: ret, returnTime, days, extras,
              subtotal: round2(subtotal), vat: round2(vat), total: round2(total),
              status: "Pending", createdAt: new Date().toISOString(),
            };
            setBookings(addBooking(b)); setConfirmed(b); go("confirmed");
          }} />
      )}

      {view === "confirmed" && confirmed && (
        <section className="section flow">
          <div className="confirm">
            <div className="confirm-check">✓</div>
            <h2>Booking received!</h2>
            <StatusBadge status={confirmed.status} />
            <p className="confirm-code">{confirmed.ref}</p>
            <p>{confirmed.carName} · {confirmed.customerName}<br />
              Pickup: {confirmed.pickupLocation} · {fmtDate(confirmed.pickupDate)} at {confirmed.pickupTime}<br />
              Return: {confirmed.returnLocation} · {fmtDate(confirmed.returnDate)} at {confirmed.returnTime}</p>
            <p>{confirmed.protection ? `${confirmed.protection.name} (deductible ${money(confirmed.protection.deductible)})` : "No protection"} · {confirmed.mileage ?? MILEAGE_LABEL}{confirmed.flexible ? " · Stay flexible" : ""}</p>
            {confirmed.extras.length ? <p className="small">Extras: {confirmed.extras.map((e) => e.name).join(", ")}</p> : null}
            {confirmed.delivery ? <p className="small">Delivery: {confirmed.delivery.km} km × AED {confirmed.delivery.perKm}/km (minimum AED {confirmed.delivery.minimum}) = {money(confirmed.delivery.price)} — anywhere in the UAE, charges may apply.</p> : null}
            {confirmed.extraKmPrice != null && <p className="small">Mileage: 250 km/day included ({confirmed.days * 250} km total). Extra km charged at AED {confirmed.extraKmPrice.toFixed(2)}/km at return — not included in the total above.</p>}
            <p>Total due at pickup: <strong>{money(confirmed.total)}</strong> (incl. 5% VAT) — {confirmed.payMethod}</p>
            <p className="small">Your booking is saved and pending confirmation — no need to message us.
              Keep reference <strong>{confirmed.ref}</strong> and track it anytime under “My bookings” with your phone number.</p>
            <div className="flow-btns center-btns">
              <button className="btn btn-ghost" onClick={() => setShowBookings(true)}>View my booking</button>
              <button className="btn btn-primary" onClick={() => { setConfirmed(null); setSelected(null); go("home"); }}>Done</button>
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        <div>
          <p className="logo">{BRAND.name}<span> RENT A CAR</span></p>
          <p className="logo-ar footer-ar" lang="ar" dir="rtl">{BRAND.arabicName}</p>
          <p>{BRAND.tagline}</p><p>★ {BRAND.rating} · {BRAND.reviews} Google reviews</p>
        </div>
        <div><h4>Rent</h4><a href="#classes" onClick={() => go("home")}>Cars</a><a href="#deals" onClick={() => go("home")}>Deals</a><a href="#locations" onClick={() => go("home")}>Locations</a></div>
        <div><h4>Help</h4><a href="#faq" onClick={() => go("home")}>FAQ</a>
          <a href={`tel:${BRAND.phone.replace(/\s/g, "")}`}>{BRAND.phone}</a>
          <a href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp us</a>
          <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></div>
        <div><h4>Visit us</h4><p>{BRAND.address}</p><p>{BRAND.hours}</p></div>
        <p className="legal">© {new Date().getFullYear()} {BRAND.fullName} · <span lang="ar">{BRAND.arabicName}</span> · Abu Hail, Dubai, UAE. Prices in AED, 5% VAT shown before you book. Pay at pickup — no card details are collected on this website.</p>
      </footer>

      <div className="mobile-bar">
        <button className="btn btn-primary" onClick={() => go(view === "home" ? "results" : view)}>
          {view === "home" ? `Show cars · from ${money(fromPrice)}/day` : `Total ${money(round2(total))}`}</button>
        <a className="btn btn-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
      <a className="whatsapp-float" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="WhatsApp us">WhatsApp us</a>

      {showBookings && (
        <MyBookings bookings={bookings}
          onCancel={(ref) => setBookings(updateBookingStatus(ref, "Cancelled"))}
          onClose={() => setShowBookings(false)} />
      )}
    </main>
  );
}

interface DriverForm {
  email: string; first: string; last: string; phone: string; company: string;
  whatsapp: boolean; ageOk: boolean; licence: string; invoice: string; flight: string;
  payMethod: string; terms: boolean;
}

function Review(props: {
  car: Car; days: number; driverAge: number; total: number; subtotal: number; vat: number;
  overview: React.ReactNode; summaryBar: React.ReactNode; head: React.ReactNode;
  onBook: (d: DriverForm) => void;
}) {
  const [f, setF] = useState<DriverForm>({
    email: "", first: "", last: "", phone: "", company: "", whatsapp: true,
    ageOk: false, licence: "", invoice: "", flight: "",
    payMethod: "Pay at pickup — card", terms: false,
  });
  const set = (k: keyof DriverForm, v: string | boolean) => setF({ ...f, [k]: v });
  const ok = /.+@.+\..+/.test(f.email) && f.first.trim().length > 0 && f.last.trim().length > 0
    && f.phone.trim().length >= 7 && f.ageOk && f.terms;
  return (
    <section className="section flow">
      {props.summaryBar}
      {props.head}
      <div className="flow-cols">
        <div className="review-main">
          <div className="review-card">
            <h3>Who will drive?</h3>
            <div className="form">
              <label>Email address<input type="email" value={f.email} placeholder="you@email.com"
                onChange={(e) => set("email", e.target.value)} /></label>
              <div className="form-2">
                <label>First name<input value={f.first} placeholder="Ahmed" onChange={(e) => set("first", e.target.value)} /></label>
                <label>Last name<input value={f.last} placeholder="Khan" onChange={(e) => set("last", e.target.value)} /></label>
              </div>
              <div className="form-2">
                <label>Phone number<input value={f.phone} placeholder="+971 50 000 0000" onChange={(e) => set("phone", e.target.value)} /></label>
                <label>Company (optional)<input value={f.company} placeholder="Company name" onChange={(e) => set("company", e.target.value)} /></label>
              </div>
              <label>Driver&apos;s licence number (optional now)<input value={f.licence}
                placeholder="Shown at pickup" onChange={(e) => set("licence", e.target.value)} /></label>
              <label className="check-row">
                <button type="button" role="switch" aria-checked={f.whatsapp}
                  className={f.whatsapp ? "switch on" : "switch"} onClick={() => set("whatsapp", !f.whatsapp)}><span /></button>
                Send my booking updates on WhatsApp</label>
              <label className="check-row">
                <input type="checkbox" checked={f.ageOk} onChange={(e) => set("ageOk", e.target.checked)} />
                I confirm the driver is {props.driverAge}+ years old, holds a valid licence for 1+ year, and will show it at pickup.</label>
            </div>
          </div>

          <div className="review-card">
            <h3>How would you like to pay?</h3>
            <div className="option-grid">
              {["Pay at pickup — card", "Pay at pickup — cash"].map((m) => (
                <button key={m} className={f.payMethod === m ? "option-card on" : "option-card"}
                  onClick={() => set("payMethod", m)}>
                  <strong>{m.includes("card") ? "💳 Card at pickup" : "💵 Cash at pickup"}</strong>
                  <small>{m.includes("card")
                    ? "Pay by card at the counter when you collect the car. No card details are entered on this website."
                    : "Pay in cash (AED) at the counter when you collect the car."}</small>
                </button>))}
            </div>
            <div className="form" style={{ marginTop: 16 }}>
              <label>Invoice address (optional)<input value={f.invoice}
                placeholder="Street, area, city, country" onChange={(e) => set("invoice", e.target.value)} /></label>
              <label>Flight number (optional — airport pickup)<input value={f.flight}
                placeholder="e.g. EK215" onChange={(e) => set("flight", e.target.value)} /></label>
            </div>
          </div>

          <div className="review-card">
            <h3>Price breakdown</h3>
            <table className="breakdown"><tbody>
              <tr><td>Mileage: 250 km/day included ({props.days * 250} km)<br /><small>Extra km AED 0.50/km, charged at return</small></td><td>Included</td></tr>
              <tr><td>Subtotal ({props.days} day{props.days > 1 ? "s" : ""})</td><td>{money(round2(props.subtotal))}</td></tr>
              <tr><td>VAT (5%)</td><td>{money(round2(props.vat))}</td></tr>
              <tr className="total"><td>Total due at pickup</td><td>{money(round2(props.total))}</td></tr>
            </tbody></table>
            <label className="check-row">
              <input type="checkbox" checked={f.terms} onChange={(e) => set("terms", e.target.checked)} />
              I accept the rental terms, fuel policy (same-to-same), Salik tolls at cost, and extra km over 250 km/day at AED 0.50/km charged at return.</label>
            <button className="btn btn-primary btn-booknow" disabled={!ok} onClick={() => props.onBook(f)}>
              Book now · {money(round2(props.total))} at pickup</button>
            {!ok && <p className="small">Fill in driver details, confirm age/licence and accept the terms to book.</p>}
          </div>
        </div>
        {props.overview}
      </div>
    </section>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        {children}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Booking["status"] }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status}</span>;
}

function BookingCard({ b, onCancel }: { b: Booking; onCancel: (ref: string) => void }) {
  const cancellable = b.status === "Pending" || b.status === "Confirmed";
  return (
    <div className="booking-row">
      <div>
        <strong>{b.carName}</strong> · {b.ref} <StatusBadge status={b.status} /><br />
        <small>
          {b.customerName} · {b.phone}<br />
          Pickup: {b.pickupLocation} · {b.pickupDate} {b.pickupTime}<br />
          Return: {b.returnLocation} · {b.returnDate} {b.returnTime} · {b.days}d
          {b.protection || b.mileage ? <><br />{[b.protection ? `${b.protection.name} (deductible ${money(b.protection.deductible)})` : null, b.mileage, b.flexible ? "Stay flexible" : null].filter(Boolean).join(" · ")}</> : null}
          {b.extraKmPrice != null ? <><br />Extra km: AED {b.extraKmPrice.toFixed(2)}/km at return</> : null}
          {b.extras.length ? <><br />Extras: {b.extras.map((e) => e.name).join(", ")}</> : null}
          {b.delivery ? <><br />Delivery: {b.delivery.km} km × AED {b.delivery.perKm}/km (min AED {b.delivery.minimum}) = {money(b.delivery.price)}</> : null}
          <br />Total due at pickup: <strong>{money(b.total)}</strong>{b.payMethod ? ` · ${b.payMethod}` : ""}
        </small>
      </div>
      {cancellable && (
        <button className="btn btn-ghost danger"
          onClick={() => { if (window.confirm(`Cancel booking ${b.ref}?`)) onCancel(b.ref); }}>Cancel</button>)}
    </div>
  );
}

function MyBookings({ bookings, onCancel, onClose }: {
  bookings: Booking[]; onCancel: (ref: string) => void; onClose: () => void;
}) {
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [found, setFound] = useState<Booking | null>(null);
  const [searched, setSearched] = useState(false);
  const lookup = (e: React.FormEvent) => {
    e.preventDefault(); setFound(findBooking(ref, phone, bookings)); setSearched(true);
  };
  const foundFresh = found ? bookings.find((b) => b.ref === found.ref) ?? null : null;
  return (
    <Modal onClose={onClose}>
      <h2>View / edit my booking</h2>
      <form className="form lookup-form" onSubmit={lookup}>
        <p className="small">Find a booking with your reference and the phone number you booked with. You can cancel it here.</p>
        <div className="form-2">
          <label>Booking reference<input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="INF-XXXXXX" required /></label>
          <label>Phone number<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 000 0000" required /></label>
        </div>
        <button className="btn btn-primary" type="submit">Find my booking</button>
        {searched && !foundFresh && (
          <p className="small">No booking found with that reference + phone on this device. Check the reference and try the phone number you booked with.</p>)}
      </form>
      {foundFresh && <BookingCard b={foundFresh} onCancel={onCancel} />}
      <h3 className="my-bookings-head">Bookings on this device ({bookings.length})</h3>
      {bookings.length === 0 && <p className="empty">No bookings yet. Show cars and pick one.</p>}
      {bookings.map((b) => <BookingCard key={b.ref} b={b} onCancel={onCancel} />)}
    </Modal>
  );
}
