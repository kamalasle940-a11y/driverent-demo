"use client";
import { useEffect, useMemo, useState } from "react";
import { BRAND, money } from "@/lib/config";
import { CARS, EXTRAS, type Car, type Category } from "@/lib/cars";
import CarArt from "@/components/CarArt";

const CATS: ("All" | Category)[] = ["All", "Economy", "Compact", "Sedan", "SUV", "Luxury", "Van"];
const today = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return d.toISOString().slice(0, 10); };
const daysBetween = (a: string, b: string) => Math.max(1, Math.round((+new Date(b) - +new Date(a)) / 86400000) || 1);

interface Booking {
  code: string; carId: string; carName: string; location: string; pickup: string; pickupTime: string;
  ret: string; returnTime: string; days: number; extras: string[]; total: number; name: string; createdAt: string;
}

export default function Home() {
  const [location, setLocation] = useState(BRAND.locations[0].id);
  const [pickup, setPickup] = useState(today(1));
  const [ret, setRet] = useState(today(4));
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [sort, setSort] = useState<"price-asc" | "price-desc" | "seats">("price-asc");
  const [detail, setDetail] = useState<Car | null>(null);
  const [bookingCar, setBookingCar] = useState<Car | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showBookings, setShowBookings] = useState(false);
  const days = daysBetween(pickup, ret);
  const locName = BRAND.locations.find((l) => l.id === location)?.name ?? "";

  useEffect(() => { try { setBookings(JSON.parse(localStorage.getItem("driverent-bookings") || "[]")); } catch {} }, []);
  const saveBooking = (b: Booking) => {
    const next = [b, ...bookings]; setBookings(next);
    localStorage.setItem("driverent-bookings", JSON.stringify(next));
  };
  const cancelBooking = (code: string) => {
    const next = bookings.filter((b) => b.code !== code); setBookings(next);
    localStorage.setItem("driverent-bookings", JSON.stringify(next));
  };

  const fleet = useMemo(() => {
    const list = CARS.filter((c) => cat === "All" || c.category === cat);
    return [...list].sort((a, b) =>
      sort === "price-asc" ? a.pricePerDay - b.pricePerDay :
      sort === "price-desc" ? b.pricePerDay - a.pricePerDay : b.seats - a.seats);
  }, [cat, sort]);

  const scrollFleet = () => document.getElementById("fleet")?.scrollIntoView({ behavior: "smooth" });

  return (
    <main>
      <header className="nav">
        <a className="logo" href="#top">{BRAND.name}<span>.</span></a>
        <nav>
          <a href="#fleet">Cars</a><a href="#deals">Deals</a><a href="#locations">Locations</a><a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-phone" href={`tel:${BRAND.phone}`}>{BRAND.phone}</a>
          <button className="btn btn-ghost" onClick={() => setShowBookings(true)}>
            My bookings{bookings.length ? ` (${bookings.length})` : ""}
          </button>
        </div>
      </header>

      {/* HERO + SEARCH */}
      <section className="hero" id="top">
        <div className="hero-inner">
          <p className="hero-kicker">Kitchener · Waterloo · Toronto · Airports</p>
          <h1>{BRAND.tagline}</h1>
          <p className="hero-sub">New cars, unlimited kilometres, free cancellation up to 24h before pickup. Prices in {BRAND.currency}, no surprises at the counter.</p>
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
            <button className="btn btn-primary btn-search" type="submit">Search cars</button>
          </form>
          <p className="hero-note">{days} day{days > 1 ? "s" : ""} · {locName} · free cancellation</p>
        </div>
      </section>

      {/* FLEET */}
      <section className="section" id="fleet">
        <div className="section-head">
          <div><h2>Choose your car</h2><p>{fleet.length} cars available in {locName} · total for {days} day{days > 1 ? "s" : ""} shown on each card</p></div>
          <label className="sort">Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="seats">Most seats</option>
            </select>
          </label>
        </div>
        <div className="chips">
          {CATS.map((c) => <button key={c} className={cat === c ? "chip on" : "chip"} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="grid">
          {fleet.map((car) => (
            <article className="card" key={car.id}>
              <div className="card-art" style={{ background: `linear-gradient(135deg, ${car.color}33, #141416 70%)` }}>
                {car.deal && <span className="deal-badge">{car.deal}</span>}
                <CarArt car={car} />
              </div>
              <div className="card-body">
                <div className="card-top"><h3>{car.name}</h3><span className="cat">{car.category}</span></div>
                <ul className="specs">
                  <li>{car.seats} seats</li><li>{car.bags} bags</li><li>{car.transmission}</li><li>{car.ac ? "A/C" : "No A/C"}</li>
                </ul>
                <p className="fuel">{car.fuel} · {car.mileage}</p>
                <div className="price-row">
                  <div><strong>{money(car.pricePerDay)}</strong><span> /day</span><small>{money(car.pricePerDay * days)} total · {days}d</small></div>
                  <div className="card-btns">
                    <button className="btn btn-ghost" onClick={() => setDetail(car)}>Details</button>
                    <button className="btn btn-primary" onClick={() => setBookingCar(car)}>Book</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
        {fleet.length === 0 && <p className="empty">No cars in this category — try another filter.</p>}
      </section>

      {/* DEALS */}
      <section className="section deals" id="deals">
        <h2>Deals right now</h2>
        <div className="deal-grid">
          {[
            ["Weekend escape", "25% off Friday–Monday rentals at Kitchener & Waterloo.", "WEEKEND25"],
            ["Long rental, lower rate", "Rent 7+ days and the daily price drops automatically.", "Auto-applied"],
            ["Airport pickup", "Free shuttle at Pearson (YYZ) and Waterloo (YKF).", "Auto-applied"],
            ["Student discount", "15% off with a valid student ID, age 21+.", "STUDENT15"],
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
            ["Unlimited kilometres", "Drive to Toronto, Niagara or the cottage — no per-km charges on most cars."],
            ["Free cancellation", "Plans change. Cancel free up to 24 hours before pickup, full refund."],
            ["Winter-ready fleet", "AWD options and winter tires fitted November to April, included."],
            ["No counter surprises", "The price you book is the price you pay. Taxes shown before you confirm."],
            ["24/7 roadside help", "Flat tire or dead battery? One call, we sort it — anywhere in Ontario."],
            ["Fast pickup", "Book online, show your licence, drive away in under 10 minutes."],
          ].map(([t, d]) => <div className="why" key={t}><h3>{t}</h3><p>{d}</p></div>)}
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
            ["What do I need to rent?", "A valid driver's licence held for at least 1 year, a credit card in the driver's name, and government photo ID. Minimum age is 21 (25 for Luxury)."],
            ["Is insurance included?", "Basic third-party liability is included in every rental. Add Full Protection at booking for a $0 deductible."],
            ["Can I drive to the US?", "Yes — tell us at pickup so we note it on your contract. Unlimited-km cars stay unlimited across the border."],
            ["What is the fuel policy?", "Full-to-full: pick up full, return full. Or prepay a tank in extras and return it empty."],
            ["Can someone else drive?", "Yes, add an Additional Driver in extras — they must show their licence at pickup."],
            ["How do I cancel?", "Free cancellation up to 24 hours before pickup from My Bookings or by phone. Prepaid amounts are refunded in full."],
          ].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <footer className="footer">
        <div>
          <p className="logo">{BRAND.name}<span>.</span></p>
          <p>{BRAND.tagline}</p>
        </div>
        <div><h4>Rent</h4><a href="#fleet">Cars</a><a href="#deals">Deals</a><a href="#locations">Locations</a></div>
        <div><h4>Help</h4><a href="#faq">FAQ</a><a href={`tel:${BRAND.phone}`}>{BRAND.phone}</a><a href={`mailto:${BRAND.email}`}>{BRAND.email}</a></div>
        <div><h4>Company</h4><p>Demo website — company name, cars and prices are placeholders to be replaced.</p></div>
        <p className="legal">© {new Date().getFullYear()} {BRAND.name}. Demo only — no real bookings are taken.</p>
      </footer>

      {detail && (
        <Modal onClose={() => setDetail(null)}>
          <div className="card-art big" style={{ background: `linear-gradient(135deg, ${detail.color}33, #141416 70%)` }}>
            {detail.deal && <span className="deal-badge">{detail.deal}</span>}<CarArt car={detail} large />
          </div>
          <h2>{detail.name} <span className="cat">{detail.category}</span></h2>
          <ul className="specs"><li>{detail.seats} seats</li><li>{detail.bags} bags</li><li>{detail.transmission}</li><li>{detail.fuel}</li><li>{detail.mileage}</li></ul>
          <h4>Included features</h4>
          <ul className="features">{detail.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <div className="price-row">
            <div><strong>{money(detail.pricePerDay)}</strong><span> /day</span><small>{money(detail.pricePerDay * days)} for {days} days</small></div>
            <button className="btn btn-primary" onClick={() => { setBookingCar(detail); setDetail(null); }}>Book this car</button>
          </div>
        </Modal>
      )}

      {bookingCar && (
        <BookingFlow car={bookingCar} location={location} setLocation={setLocation}
          pickup={pickup} ret={ret} pickupTime={pickupTime} returnTime={returnTime}
          setPickup={setPickup} setRet={setRet} setPickupTime={setPickupTime} setReturnTime={setReturnTime}
          onClose={() => setBookingCar(null)} onDone={saveBooking} />
      )}

      {showBookings && (
        <Modal onClose={() => setShowBookings(false)}>
          <h2>My bookings</h2>
          {bookings.length === 0 && <p className="empty">No bookings yet. Pick a car and hit Book.</p>}
          {bookings.map((b) => (
            <div className="booking-row" key={b.code}>
              <div><strong>{b.carName}</strong> · {b.code}<br />
                <small>{b.location} · {b.pickup} {b.pickupTime} → {b.ret} {b.returnTime} · {b.days}d · {money(b.total)}</small></div>
              <button className="btn btn-ghost danger" onClick={() => cancelBooking(b.code)}>Cancel</button>
            </div>
          ))}
        </Modal>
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
  const extrasTotal = EXTRAS.filter((e) => extras.includes(e.id))
    .reduce((s, e) => s + (e.per === "day" ? e.price * days : e.price), 0);
  const subtotal = car.pricePerDay * days + extrasTotal;
  const tax = subtotal * 0.13; // Ontario HST
  const total = subtotal + tax;
  const driverOk = name.trim().length > 1 && /.+@.+\..+/.test(email) && phone.trim().length >= 7;

  const confirm = () => {
    const code = "DR-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    const b: Booking = {
      code, carId: car.id, carName: car.name, location: locName, pickup: props.pickup,
      pickupTime: props.pickupTime, ret: props.ret, returnTime: props.returnTime, days,
      extras: EXTRAS.filter((e) => extras.includes(e.id)).map((e) => e.name),
      total: Math.round(total * 100) / 100, name, createdAt: new Date().toISOString(),
    };
    props.onDone(b); setConfirmed(b);
  };

  if (confirmed) return (
    <Modal onClose={props.onClose}>
      <div className="confirm">
        <div className="confirm-check">✓</div>
        <h2>Booking confirmed!</h2>
        <p className="confirm-code">{confirmed.code}</p>
        <p>{confirmed.carName} · {confirmed.location}<br />
          {confirmed.pickup} at {confirmed.pickupTime} → {confirmed.ret} at {confirmed.returnTime}</p>
        <p>Total due at pickup: <strong>{money(confirmed.total)}</strong> (incl. HST)</p>
        <p className="small">Show this code and your driver's licence at the counter. Free cancellation up to 24h before pickup. (Demo — nothing was charged.)</p>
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
          <label>Driver full name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex Smith" /></label>
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></label>
          <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(519) 555-0100" /></label>
          <label>Driver's licence number (optional now)<input value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="Shown at pickup" /></label>
          <p className="small">Driver must be 21+ (25+ for Luxury) with licence held 1+ year and a credit card in their name.</p>
        </div>
      )}

      {step === 4 && (
        <div className="summary">
          <div className="card-art" style={{ background: `linear-gradient(135deg, ${car.color}33, #141416 70%)` }}><CarArt car={car} /></div>
          <p><strong>{car.name}</strong> · {locName}<br />{props.pickup} {props.pickupTime} → {props.ret} {props.returnTime} · Driver: {name}</p>
          <table>
            <tbody>
              <tr><td>{car.name} × {days} day{days > 1 ? "s" : ""}</td><td>{money(car.pricePerDay * days)}</td></tr>
              {EXTRAS.filter((e) => extras.includes(e.id)).map((e) => (
                <tr key={e.id}><td>{e.name}{e.per === "day" ? ` × ${days}d` : ""}</td><td>{money(e.per === "day" ? e.price * days : e.price)}</td></tr>
              ))}
              <tr><td>HST (13%)</td><td>{money(Math.round(tax * 100) / 100)}</td></tr>
              <tr className="total"><td>Total due at pickup</td><td>{money(Math.round(total * 100) / 100)}</td></tr>
            </tbody>
          </table>
          <p className="small">No payment taken now in this demo. Free cancellation up to 24h before pickup.</p>
        </div>
      )}

      <div className="flow-btns">
        {step > 1 && <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button>}
        <span className="flow-total">{money(Math.round(total * 100) / 100)} total</span>
        {step < 4
          ? <button className="btn btn-primary" disabled={step === 3 && !driverOk} onClick={() => setStep(step + 1)}>Continue</button>
          : <button className="btn btn-primary" onClick={confirm}>Confirm booking</button>}
      </div>
    </Modal>
  );
}
