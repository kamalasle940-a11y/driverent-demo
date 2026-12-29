"use client";
import { useEffect, useMemo, useState } from "react";
import { BRAND, money, whatsappUrl } from "@/lib/config";
import { CARS, CATEGORIES, EXTRAS, type Car, type Category } from "@/lib/cars";
import { loadFleet, FLEET_KEY } from "@/lib/fleet";
import { loadBookings, addBooking, updateBookingStatus, findBooking, makeRef, BOOKINGS_KEY, type Booking } from "@/lib/bookings";
import CarPhoto from "@/components/CarPhoto";

const CATS: ("All" | Category)[] = ["All", ...CATEGORIES];
const today = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return d.toISOString().slice(0, 10); };
const daysBetween = (a: string, b: string) => Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) || 1);


export default function Home() {
  const [location, setLocation] = useState(BRAND.locations[0].id);
  const [returnLocation, setReturnLocation] = useState(BRAND.locations[0].id);
  const [pickup, setPickup] = useState(today(1));
  const [ret, setRet] = useState(today(4));
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<"price-asc" | "price-desc" | "seats">("price-asc");
  const [cars, setCars] = useState<Car[]>(CARS);
  const [detail, setDetail] = useState<Car | null>(null);
  const [bookingCar, setBookingCar] = useState<Car | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showBookings, setShowBookings] = useState(false);
  const [tab, setTab] = useState<"cars" | "monthly" | "airport">("cars");
  const days = daysBetween(pickup, ret);
  const locName = BRAND.locations.find((l) => l.id === location)?.name ?? "";

  useEffect(() => {
    setBookings(loadBookings());
    const onStorage = (e: StorageEvent) => { if (e.key === BOOKINGS_KEY || e.key === null) setBookings(loadBookings()); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  // Fleet: real cars by default, /admin Fleet Manager overrides (localStorage) when present.
  useEffect(() => {
    setCars(loadFleet());
    const onStorage = (e: StorageEvent) => { if (e.key === FLEET_KEY || e.key === null) setCars(loadFleet()); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const saveBooking = (b: Booking) => setBookings(addBooking(b));
  const cancelBooking = (ref: string) => setBookings(updateBookingStatus(ref, "Cancelled"));

  const fleet = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cars.filter((c) =>
      (cat === "All" || c.category === cat) &&
      (!onlyAvailable || c.available) &&
      (!q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)));
    return [...list].sort((a, b) =>
      Number(b.available) - Number(a.available) || // available cars first
      (sort === "price-asc" ? a.pricePerDay - b.pricePerDay :
       sort === "price-desc" ? b.pricePerDay - a.pricePerDay : b.seats - a.seats));
  }, [cars, cat, query, onlyAvailable, sort]);
  const availableCars = cars.filter((c) => c.available);
  const fromPrice = Math.min(...(availableCars.length ? availableCars : cars).map((c) => c.pricePerDay));
  const heroCar = cars.find((c) => c.id === "toyota-land-cruiser") ?? cars[cars.length - 1];

  const scrollFleet = () => document.getElementById("fleet")?.scrollIntoView({ behavior: "smooth" });

  return (
    <main>
      <header className="nav">
        <a className="logo-wrap" href="#top"><span className="logo">{BRAND.name}<span> RENT A CAR</span></span><span className="logo-ar" lang="ar" dir="rtl">{BRAND.arabicName}</span></a>
        <nav>
          <a href="#fleet">Cars</a><a href="#deals">Deals</a><a href="#locations">Locations</a><a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-phone" href={`tel:${BRAND.phone.replace(/\s/g, "")}`}>{BRAND.phone}</a>
          <a className="btn btn-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp us</a>
          <button className="btn btn-ghost" onClick={() => setShowBookings(true)}>
            My bookings{bookings.length ? ` (${bookings.length})` : ""}
          </button>
        </div>
      </header>

      {/* HERO + SEARCH */}
      <section className="hero" id="top">
        <div className="hero-inner">
          <p className="hero-kicker">Abu Hail, Dubai · Open 24 hours · ★ {BRAND.rating} ({BRAND.reviews} reviews)</p>
          <h1>RENT A CAR.<br /><span className="h1-orange">OWN DUBAI.</span></h1>
          <p className="hero-sub">2022+ models from {money(fromPrice)}/day — economy to Range Rover VIP. Free cancellation up to 24h before pickup, no surprises at the counter.</p>
          <div className="widget-tabs" role="tablist" aria-label="Rental type">
            {([["cars", "🚗 Cars"], ["monthly", "📅 Monthly rental"], ["airport", "✈️ Airport delivery"]] as const).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? "wtab on" : "wtab"}
                onClick={() => { setTab(id); if (id === "airport") setLocation("dxb"); if (id === "monthly") { setPickup(today(1)); setRet(today(31)); } }}>
                {label}</button>
            ))}
          </div>
          <form className="search" onSubmit={(e) => { e.preventDefault(); scrollFleet(); }}>
            <label>Pickup location
              <select value={location} onChange={(e) => setLocation(e.target.value)}>
                {BRAND.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </label>
            <label>Pickup date<input type="date" value={pickup} min={today()} onChange={(e) => setPickup(e.target.value)} /></label>
            <label>Time<input type="time" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} /></label>
            <label>Return date<input type="date" value={ret} min={pickup} onChange={(e) => setRet(e.target.value)} /></label>
            <label>Time<input type="time" value={returnTime} onChange={(e) => setReturnTime(e.target.value)} /></label>
            <label>Return location
              <select value={returnLocation} onChange={(e) => setReturnLocation(e.target.value)}>
                {BRAND.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </label>
            <button className="btn btn-primary btn-search" type="submit">Show cars →</button>
          </form>
          <p className="hero-note">{tab === "monthly" ? "Monthly deal applied at booking · " : tab === "airport" ? "We meet you at DXB arrivals, 24h · " : ""}{days} day{days > 1 ? "s" : ""} · {locName} · free cancellation · no payment now</p>
          <div className="trust-badges">
            <span>★ {BRAND.rating} · {BRAND.reviews} Google reviews</span><span>Open 24 hours</span>
            <span>Free delivery · Deira & Abu Hail</span><span>No hidden fees</span><span>Free cancellation</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true"><CarPhoto car={heroCar} large /><div className="hero-price-tag">{heroCar.name.replace("Toyota ", "")} <strong>{money(heroCar.pricePerDay)}</strong>/day</div></div>
      </section>

      <div className="sticky-bar">
        <span><strong>{locName}</strong> · {pickup} → {ret} · {days} day{days>1?"s":""}</span>
        <span className="sticky-from">Cars from <strong>{money(fromPrice)}/day</strong></span>
        <button className="btn btn-primary" onClick={scrollFleet}>Book a car</button>
        <a className="btn btn-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>

      {/* VEHICLE CLASSES */}
      <section className="section classes-section">
        <div className="section-head"><div><p className="eyebrow">Vehicle classes</p><h2>Pick your class</h2></div>
          <p className="muted">Every car 2022 or newer · tap a class to filter the fleet</p></div>
        <div className="class-row">
          {CATEGORIES.map((c) => {
            const inClass = cars.filter((x) => x.category === c);
            if (!inClass.length) return null;
            const cheapest = inClass.reduce((a, b) => (a.pricePerDay <= b.pricePerDay ? a : b));
            return (
              <button key={c} className={cat === c ? "class-card on" : "class-card"}
                onClick={() => { setCat(cat === c ? "All" : c); scrollFleet(); }}>
                <span className="class-art"><CarPhoto car={cheapest} /></span>
                <strong>{c}</strong>
                <small>{cheapest.name} · 2022+</small>
                <span className="class-price">from {money(cheapest.pricePerDay)}<small>/day</small></span>
              </button>
            );
          })}
        </div>
      </section>

      {/* STATS + HOW IT WORKS */}
      <section className="section stats-section">
        <div className="stats">
          {[["4.9★","Google rating"],["51","happy reviews"],["24/7","open every day"],["10 min","average pickup"],[String(fromPrice),"AED/day from"]].map(([n,l])=>(
            <div className="stat" key={l}><strong>{n}</strong><span>{l}</span></div>))}
        </div>
        <h2 className="center">Renting is easy</h2>
        <div className="steps3">
          {[["1","Pick your car",`Choose from economy to Range Rover VIP, from AED ${fromPrice}/day.`],["2","Book in 2 minutes","Book online right here — no payment now, free cancellation."],["3","Drive Dubai","Pickup in Abu Hail or free delivery in Deira & Abu Hail."]].map(([n,t,d])=>(
            <div className="step3" key={n}><span className="step-num">{n}</span><h3>{t}</h3><p>{d}</p></div>))}
        </div>
      </section>

      {/* FLEET */}
      <section className="section" id="fleet">
        <div className="section-head">
          <div><h2>Choose your car</h2><p>{availableCars.length} of {cars.length} cars available in {locName} · total for {days} day{days > 1 ? "s" : ""} shown on each card</p></div>
          <label className="sort">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="seats">Most seats</option>
            </select>
          </label>
        </div>
        <div className="fleet-tools">
          <input className="fleet-search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="🔎 Search cars — e.g. Sunny, Pajero, VIP…" aria-label="Search cars" />
          <label className="only-available">
            <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} />
            Available only
          </label>
        </div>
        <div className="chips">
          {CATS.map((c) => <button key={c} className={cat === c ? "chip on" : "chip"} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="grid">
          {fleet.map((car) => (
            <article className={car.available ? "card" : "card unavailable"} key={car.id}>
              <div className="card-art" style={{ background: `linear-gradient(135deg, ${car.color}, ${car.color2} 75%)` }}>
                {car.deal && <span className="deal-badge">{car.deal}</span>}
                {["nissan-sunny","hyundai-elantra","kia-picanto"].includes(car.id) && <span className="popular-badge">★ Popular</span>}
                <span className={car.available ? "avail-badge on card-avail" : "avail-badge off card-avail"}>
                  {car.available ? "● Available" : "● Unavailable"}</span>
                <CarPhoto car={car} />
              </div>
              <div className="card-body">
                <div className="card-top"><h3>{car.name}</h3><span className="cat">{car.year} · {car.category}</span></div>
                <ul className="specs">
                  <li>{car.seats} seats</li><li>{car.bags} bags</li><li>{car.transmission}</li><li>{car.ac ? "A/C" : "No A/C"}</li>
                </ul>
                <p className="fuel">{car.fuel} · {car.mileage}</p>
                <ul className="perks"><li>✓ Free cancellation</li><li>✓ {car.mileage}</li><li>✓ Insurance included</li></ul>
                <div className="price-row">
                  <div><s className="was">{money(Math.round(car.pricePerDay*1.35/5)*5)}</s> <span className="save">Save 26%</span><br/><strong>{money(car.pricePerDay)}</strong><span> /day</span><small>{money(car.pricePerDay * days)} total · {days} day{days>1?"s":""}</small></div>
                </div>
                <div className="card-btns">
                  <button className="btn btn-ghost" onClick={() => setDetail(car)}>Details</button>
                  <button className="btn btn-primary btn-booknow" disabled={!car.available}
                    onClick={() => car.available && setBookingCar(car)}>
                    {car.available ? "Book Now →" : "Unavailable"}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {fleet.length === 0 && <p className="empty">No cars match — try another search or filter.</p>}
      </section>

      {/* DEALS */}
      <section className="section deals" id="deals">
        <p className="eyebrow">Offers</p><h2>Deals right now</h2>
        <div className="deal-grid">
          {[
            ["Monthly rental", "Rent by the month and save big on economy cars — ask us on WhatsApp.", "MONTHLY"],
            ["Weekly rental", "Rent 7+ days and the daily price drops automatically.", "Auto-applied"],
            ["Airport delivery", "We deliver to Dubai Airport (DXB) arrivals, 24 hours a day.", "Auto-applied"],
            ["Free delivery in Dubai", "Free car delivery in Deira & Abu Hail on rentals of 3+ days.", "Auto-applied"],
          ].map(([t, d, code]) => (
            <div className="deal" key={t}><h3>{t}</h3><p>{d}</p><span className="code">{code}</span></div>
          ))}
        </div>
      </section>

      {/* WHY US */}
      <section className="section">
        <h2>Why rent with {BRAND.name}?</h2>
        <div className="why-grid">
          {[
            ["Economy prices", `Dubai's best-value economy cars from AED ${fromPrice}/day, with monthly deals too.`],
            ["Free cancellation", "Plans change. Cancel free up to 24 hours before pickup, full refund."],
            ["Open 24 hours", "Landing at 3 AM? Our Abu Hail office and DXB delivery never close."],
            ["No counter surprises", "The price you book is the price you pay. 5% VAT shown before you confirm."],
            ["24/7 roadside help", "Flat tyre or dead battery? One call or WhatsApp, we sort it — anywhere in the UAE."],
            ["Book online, track anytime", "Book on this site in 2 minutes and track it with your reference + phone."],
          ].map(([t, d]) => <div className="why" key={t}><h3>{t}</h3><p>{d}</p></div>)}
        </div>
      </section>

      {/* BENEFITS */}
      <section className="section benefits">
        <div className="benefits-copy">
          <p className="eyebrow">Infinity benefits</p>
          <h2>Book in 2 minutes.<br />Drive in 10.</h2>
          <p className="muted">No app download, no account, no payment now. Reserve online right here and pay at pickup — card or cash.</p>
          <div className="benefits-btns">
            <button className="btn btn-primary" onClick={scrollFleet}>Book a car</button>
            <button className="btn btn-ghost" onClick={() => setShowBookings(true)}>Track my booking</button>
          </div>
        </div>
        <div className="benefits-list">
          {[["2022+ fleet","Every model 2022 or newer, cleaned & checked before pickup."],["Free cancellation","Cancel free up to 24h before pickup, full refund."],["Open 24/7","Abu Hail office + DXB airport delivery, day and night."],["No hidden fees","5% VAT shown upfront. The price you book is the price you pay."],["Free delivery","Deira & Abu Hail free on 3+ day rentals."],["Monthly deals","Long-term prices that beat daily rates — ask on WhatsApp."]].map(([t,d])=>(
            <div className="benefit" key={t}><span className="benefit-check">✓</span><div><strong>{t}</strong><p>{d}</p></div></div>))}
        </div>
      </section>

      {/* REVIEWS — sample reviews, replace with real Google reviews before launch */}
      <section className="section reviews">
        <h2 className="center">Drivers love Infinity ★ {BRAND.rating}</h2>
        <p className="center muted">{BRAND.reviews} Google reviews · Abu Hail, Dubai</p>
        <div className="review-grid">
          {[["Ahmed","Deira","Booked a Sunny on WhatsApp, car delivered to Deira in 30 minutes. Clean, cheap, zero hassle."],["Sara","Abu Hail","Rented an Elantra for a month. Best price I found in Dubai and the team replies instantly."],["Mohammed","DXB Airport","Landed at 2 AM, they were waiting with the car. 24 hours is real. Highly recommended."],["Priya","Bur Dubai","No hidden fees, deposit returned fast. The Picanto was perfect for city driving."],["Omar","Sharjah","Patrol for a family trip — spotless inside, fair price, free cancellation gave peace of mind."],["Fatima","JLT","Second time renting. Always on time, cars always clean. My go-to in Dubai now."]].map(([n,a,t])=>(
            <figure className="review" key={n}><div className="stars">★★★★★</div><blockquote>“{t}”</blockquote><figcaption><strong>{n}</strong> · {a}</figcaption></figure>))}
        </div>
      </section>

      {/* LOCATIONS */}
      <section className="section" id="locations">
        <h2>Locations</h2>
        <div className="loc-grid">
          {BRAND.locations.map((l) => (
            <button className={location === l.id ? "loc on" : "loc"} key={l.id}
              onClick={() => { setLocation(l.id); scrollFleet(); }}>
              {l.tag && <span className="deal-badge">{l.tag}</span>}
              <h3>{l.name}</h3><p>{l.address}</p><small>{l.hours}</small>
            </button>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="section" id="faq">
        <h2>Frequently asked questions</h2>
        <div className="faq">
          {[
            ["What do I need to rent?", "UAE residents: Emirates ID + valid UAE driving licence. Tourists: passport, visit visa and an international driving permit (or a licence from an approved country). Minimum age is 21 (25 for Luxury)."],
            ["Is insurance included?", "Basic insurance is included in every rental. Add Full Protection at booking for zero excess."],
            ["Can I drive to other Emirates?", "Yes — drive anywhere in the UAE, including Abu Dhabi and Sharjah. Salik tolls are charged at cost. Oman trips need prior approval."],
            ["What is the fuel policy?", "Same-to-same: return the car with the same fuel level you picked it up with. Or prepay a tank in extras and return it empty."],
            ["Can someone else drive?", "Yes, add an Additional Driver in extras — they must show their licence at pickup."],
            ["How do I cancel?", "Free cancellation up to 24 hours before pickup from My Bookings or by phone. Prepaid amounts are refunded in full."],
          ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <footer className="footer">
        <div>
          <p className="logo">{BRAND.name}<span> RENT A CAR</span></p>
          <p className="logo-ar footer-ar" lang="ar" dir="rtl">{BRAND.arabicName}</p>
          <p>{BRAND.tagline}</p>
          <p>★ {BRAND.rating} · {BRAND.reviews} Google reviews</p>
        </div>
        <div><h4>Rent</h4><a href="#fleet">Cars</a><a href="#deals">Deals</a><a href="#locations">Locations</a></div>
        <div><h4>Help</h4><a href="#faq">FAQ</a><a href={`tel:${BRAND.phone.replace(/\s/g, "")}`}>{BRAND.phone}</a><a href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp us</a><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></div>
        <div><h4>Visit us</h4><p>{BRAND.address}</p><p>{BRAND.hours}</p></div>
        <p className="legal">© {new Date().getFullYear()} {BRAND.fullName} · <span lang="ar">{BRAND.arabicName}</span> · Abu Hail, Dubai, UAE. Prices in AED, 5% VAT added at checkout.</p>
      </footer>

      <div className="mobile-bar">
        <button className="btn btn-primary" onClick={scrollFleet}>Book a car · from {money(fromPrice)}/day</button>
        <a className="btn btn-whatsapp" href={whatsappUrl()} target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
      <a className="whatsapp-float" href={whatsappUrl()} target="_blank" rel="noreferrer" aria-label="Book on WhatsApp">WhatsApp us</a>

      {detail && (
        <Modal onClose={() => setDetail(null)}>
          <div className="card-art big" style={{ background: `linear-gradient(135deg, ${detail.color}33, #141416 70%)` }}>
            {detail.deal && <span className="deal-badge">{detail.deal}</span>}<CarPhoto car={detail} large />
          </div>
          <h2>{detail.name} <span className="cat">{detail.year} · {detail.category}</span>{" "}
            <span className={detail.available ? "avail-badge on" : "avail-badge off"}>
              {detail.available ? "● Available" : "● Unavailable"}</span></h2>
          <ul className="specs"><li>{detail.seats} seats</li><li>{detail.bags} bags</li><li>{detail.transmission}</li><li>{detail.fuel}</li><li>{detail.mileage}</li></ul>
          <h4>Included features</h4>
          <ul className="features">{detail.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <div className="price-row">
            <div><strong>{money(detail.pricePerDay)}</strong><span> /day</span><small>{money(detail.pricePerDay * days)} for {days} days</small></div>
            <button className="btn btn-primary" disabled={!detail.available}
              onClick={() => { if (detail.available) { setBookingCar(detail); setDetail(null); } }}>
              {detail.available ? "Book this car" : "Unavailable"}</button>
          </div>
        </Modal>
      )}

      {bookingCar && (
        <BookingFlow car={bookingCar} location={location} setLocation={setLocation}
          returnLocation={returnLocation} setReturnLocation={setReturnLocation}
          pickup={pickup} ret={ret} pickupTime={pickupTime} returnTime={returnTime}
          setPickup={setPickup} setRet={setRet} setPickupTime={setPickupTime} setReturnTime={setReturnTime}
          onClose={() => setBookingCar(null)} onDone={saveBooking} />
      )}

      {showBookings && (
        <MyBookings bookings={bookings} onCancel={cancelBooking}
          onClose={() => setShowBookings(false)} />
      )}
    </main>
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

function BookingFlow(props: {
  car: Car; location: string; setLocation: (v: string) => void;
  returnLocation: string; setReturnLocation: (v: string) => void;
  pickup: string; ret: string; pickupTime: string; returnTime: string;
  setPickup: (v: string) => void; setRet: (v: string) => void;
  setPickupTime: (v: string) => void; setReturnTime: (v: string) => void;
  onClose: () => void; onDone: (b: Booking) => void;
}) {
  const { car } = props;
  const [step, setStep] = useState(1);
  const [extras, setExtras] = useState<string[]>(["insurance"]);
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [licence, setLicence] = useState("");
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const days = daysBetween(props.pickup, props.ret);
  const locName = BRAND.locations.find((l) => l.id === props.location)?.name ?? "";
  const retLocName = BRAND.locations.find((l) => l.id === props.returnLocation)?.name ?? locName;
  const extrasTotal = EXTRAS.filter((e) => extras.includes(e.id))
    .reduce((s, e) => s + (e.per === "day" ? e.price * days : e.price), 0);
  const subtotal = car.pricePerDay * days + extrasTotal;
  const tax = subtotal * BRAND.vatRate; // UAE VAT 5%
  const total = subtotal + tax;
  const driverOk = name.trim().length > 1 && /.+@.+\..+/.test(email) && phone.trim().length >= 7;

  const confirm = () => {
    const b: Booking = {
      ref: makeRef(), carId: car.id, carName: car.name, pricePerDay: car.pricePerDay,
      customerName: name.trim(), phone: phone.trim(), email: email.trim(),
      licence: licence.trim() || undefined,
      pickupLocation: locName, returnLocation: retLocName,
      pickupDate: props.pickup, pickupTime: props.pickupTime,
      returnDate: props.ret, returnTime: props.returnTime, days,
      extras: EXTRAS.filter((e) => extras.includes(e.id))
        .map((e) => ({ id: e.id, name: e.name, price: e.price, per: e.per })),
      subtotal: Math.round(subtotal * 100) / 100,
      vat: Math.round(tax * 100) / 100,
      total: Math.round(total * 100) / 100,
      status: "Pending", createdAt: new Date().toISOString(),
    };
    props.onDone(b); setConfirmed(b);
  };

  if (confirmed) return (
    <Modal onClose={props.onClose}>
      <div className="confirm">
        <div className="confirm-check">✓</div>
        <h2>Booking received!</h2>
        <StatusBadge status={confirmed.status} />
        <p className="confirm-code">{confirmed.ref}</p>
        <p>{confirmed.carName} · {confirmed.customerName}<br />
          Pickup: {confirmed.pickupLocation} · {confirmed.pickupDate} at {confirmed.pickupTime}<br />
          Return: {confirmed.returnLocation} · {confirmed.returnDate} at {confirmed.returnTime}</p>
        <p>Total due at pickup: <strong>{money(confirmed.total)}</strong> (incl. 5% VAT)</p>
        <p className="small">Your booking is saved — no need to message us. We&apos;ll confirm it shortly;
          keep your reference <strong>{confirmed.ref}</strong> and use it with your phone number
          under “My bookings” to check the status anytime. Free cancellation up to 24h before pickup.</p>
        <button className="btn btn-primary" onClick={props.onClose}>Done</button>
      </div>
    </Modal>
  );

  return (
    <Modal onClose={props.onClose}>
      <h2>Book the {car.name}</h2>
      <div className="steps">{["Dates & location", "Extras", "Driver", "Review"].map((s, i) => (
        <span key={s} className={step === i + 1 ? "step on" : step > i + 1 ? "step done" : "step"}>{i + 1}. {s}</span>
      ))}</div>

      {step === 1 && (
        <div className="form">
          <label>Pickup location
            <select value={props.location} onChange={(e) => props.setLocation(e.target.value)}>
              {BRAND.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select></label>
          <div className="form-2">
            <label>Pickup date<input type="date" value={props.pickup} min={today()} onChange={(e) => props.setPickup(e.target.value)} /></label>
            <label>Time<input type="time" value={props.pickupTime} onChange={(e) => props.setPickupTime(e.target.value)} /></label>
            <label>Return date<input type="date" value={props.ret} min={props.pickup} onChange={(e) => props.setRet(e.target.value)} /></label>
            <label>Time<input type="time" value={props.returnTime} onChange={(e) => props.setReturnTime(e.target.value)} /></label>
          </div>
          <label>Return location
            <select value={props.returnLocation} onChange={(e) => props.setReturnLocation(e.target.value)}>
              {BRAND.locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select></label>
          <p className="small">{days} day{days > 1 ? "s" : ""} × {money(car.pricePerDay)} = {money(car.pricePerDay * days)}</p>
        </div>
      )}

      {step === 2 && (
        <div className="extras">
          {EXTRAS.map((e) => (
            <label key={e.id} className={extras.includes(e.id) ? "extra on" : "extra"}>
              <input type="checkbox" checked={extras.includes(e.id)}
                onChange={(ev) => setExtras(ev.target.checked ? [...extras, e.id] : extras.filter((x) => x !== e.id))} />
              <span><strong>{e.name}</strong><small>{e.desc}</small></span>
              <b>{money(e.price)}/{e.per}</b>
            </label>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="form">
          <label>Driver full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ahmed Khan" /></label>
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></label>
          <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 000 0000" /></label>
          <label>Driver's licence number (optional now)<input value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="Shown at pickup" /></label>
          <p className="small">Driver must be 21+ (25+ for Luxury) with licence held 1+ year and a credit card in their name.</p>
        </div>
      )}

      {step === 4 && (
        <div className="summary">
          <div className="card-art" style={{ background: `linear-gradient(135deg, ${car.color}33, #141416 70%)` }}><CarPhoto car={car} /></div>
          <p><strong>{car.name}</strong><br />Pickup: {locName} · {props.pickup} {props.pickupTime}<br />
            Return: {retLocName} · {props.ret} {props.returnTime}<br />Driver: {name} · {phone} · {email}</p>
          <table>
            <tbody>
              <tr><td>{car.name} × {days} day{days > 1 ? "s" : ""}</td><td>{money(car.pricePerDay * days)}</td></tr>
              {EXTRAS.filter((e) => extras.includes(e.id)).map((e) => (
                <tr key={e.id}><td>{e.name}{e.per === "day" ? ` × ${days}d` : ""}</td><td>{money(e.per === "day" ? e.price * days : e.price)}</td></tr>
              ))}
              <tr><td>VAT (5%)</td><td>{money(Math.round(tax * 100) / 100)}</td></tr>
              <tr className="total"><td>Total due at pickup</td><td>{money(Math.round(total * 100) / 100)}</td></tr>
            </tbody>
          </table>
          <p className="small">No payment taken now — pay at pickup by card or cash. Free cancellation up to 24h before pickup.</p>
        </div>
      )}

      <div className="flow-btns">
        {step > 1 && <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button>}
        <span className="flow-total">{money(Math.round(total * 100) / 100)} total</span>
        {step < 4
          ? <button className="btn btn-primary" disabled={step === 3 && !driverOk} onClick={() => setStep(step + 1)}>Continue</button>
          : <button className="btn btn-primary" onClick={confirm}>Confirm booking ✓</button>}
      </div>
    </Modal>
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
          {b.extras.length ? <><br />Extras: {b.extras.map((e) => e.name).join(", ")}</> : null}
          <br />Total due at pickup: <strong>{money(b.total)}</strong>
        </small>
      </div>
      {cancellable && (
        <button className="btn btn-ghost danger"
          onClick={() => { if (window.confirm(`Cancel booking ${b.ref}?`)) onCancel(b.ref); }}>
          Cancel</button>
      )}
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
    e.preventDefault();
    setFound(findBooking(ref, phone, bookings));
    setSearched(true);
  };
  // Keep the lookup result fresh if status changes (e.g. just cancelled).
  const foundFresh = found ? bookings.find((b) => b.ref === found.ref) ?? null : null;
  return (
    <Modal onClose={onClose}>
      <h2>My bookings</h2>
      <form className="form lookup-form" onSubmit={lookup}>
        <p className="small">Track a booking with your reference and the phone number you booked with.</p>
        <div className="form-2">
          <label>Booking reference
            <input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="INF-XXXXXX" required /></label>
          <label>Phone number
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 000 0000" required /></label>
        </div>
        <button className="btn btn-primary" type="submit">Find my booking</button>
        {searched && !foundFresh && (
          <p className="small">No booking found with that reference + phone on this device.
            Check the reference and try the phone number you booked with.</p>
        )}
      </form>
      {foundFresh && <BookingCard b={foundFresh} onCancel={onCancel} />}
      <h3 className="my-bookings-head">Bookings on this device ({bookings.length})</h3>
      {bookings.length === 0 && <p className="empty">No bookings yet. Pick a car and hit Book.</p>}
      {bookings.map((b) => <BookingCard key={b.ref} b={b} onCancel={onCancel} />)}
    </Modal>
  );
}
