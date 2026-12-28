"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { BRAND, money } from "@/lib/config";
import { CATEGORIES, type Car, type Category, type CarBody } from "@/lib/cars";
import { loadFleet, saveFleet, resetFleet, normalizeFleet, slugify } from "@/lib/fleet";
import { verifyLogin, changePassword, startSession, hasSession, endSession } from "@/lib/adminAuth";
import CarPhoto from "@/components/CarPhoto";

const BODIES: CarBody[] = ["hatch", "sedan", "suv", "sport", "van"];
const blank = (): Car => ({
  id: "", name: "", category: "Economy", pricePerDay: 50, seats: 5, bags: 2,
  transmission: "Automatic", fuel: "Petrol", ac: true, body: "sedan",
  color: "#ffb300", color2: "#ff5f00", features: [], mileage: "250 km/day included",
  available: true, year: "2022+",
});

export default function AdminPage() {
  // Login gate: "checking" until sessionStorage is read, so admin content
  // is never rendered (not even briefly) before login.
  const [auth, setAuth] = useState<"checking" | "out" | "in">("checking");
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [cars, setCars] = useState<Car[]>([]);
  const [draft, setDraft] = useState<Car>(blank());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setAuth(hasSession() ? "in" : "out"); }, []);
  // Fleet data loads only after login.
  useEffect(() => { if (auth === "in") setCars(loadFleet()); }, [auth]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await verifyLogin(loginUser, loginPass)) {
      startSession(); setAuth("in"); setLoginPass(""); setLoginError("");
    } else {
      setLoginError("Wrong username or password.");
    }
  };

  const logout = () => {
    endSession(); setAuth("out"); setCars([]); setDraft(blank());
    setEditingId(null); setMsg(""); setPw({ current: "", next: "", confirm: "" });
  };

  const submitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) { setMsg("⚠️ New password must be at least 8 characters."); return; }
    if (pw.next !== pw.confirm) { setMsg("⚠️ New passwords don't match."); return; }
    if (await changePassword(pw.current, pw.next)) {
      setPw({ current: "", next: "", confirm: "" });
      setMsg("🔐 Password changed. Use the new password next time you log in on this device.");
    } else {
      setMsg("⚠️ Current password is wrong — password not changed.");
    }
  };

  const persist = (next: Car[], note: string) => {
    setCars(next); saveFleet(next); setMsg(note);
  };
  const shown = useMemo(() => cars.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())), [cars, query]);
  const availableCount = cars.filter((c) => c.available).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.name.trim();
    if (!name || !(draft.pricePerDay > 0)) { setMsg("⚠️ Car needs a name and a price above AED 0."); return; }
    const id = editingId ?? slugify(name);
    if (!editingId && cars.some((c) => c.id === id || c.name.toLowerCase() === name.toLowerCase())) {
      setMsg(`⚠️ “${name}” is already in the fleet — duplicates are ignored. Edit the existing one instead.`);
      return;
    }
    const car: Car = { ...draft, id, name };
    persist(editingId ? cars.map((c) => (c.id === editingId ? car : c)) : [...cars, car],
      editingId ? `✅ Saved ${name} — ${money(car.pricePerDay)}/day.` : `✅ Added ${name} — ${money(car.pricePerDay)}/day.`);
    setDraft(blank()); setEditingId(null);
  };

  const edit = (car: Car) => { setDraft({ ...car }); setEditingId(car.id); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const remove = (car: Car) => {
    if (!window.confirm(`Delete ${car.name} from the fleet?`)) return;
    persist(cars.filter((c) => c.id !== car.id), `🗑️ Deleted ${car.name}.`);
    if (editingId === car.id) { setDraft(blank()); setEditingId(null); }
  };
  const toggle = (car: Car) =>
    persist(cars.map((c) => c.id === car.id ? { ...c, available: !c.available } : c),
      `${car.name} is now ${car.available ? "unavailable (hidden from booking)" : "available for booking"}.`);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ company: BRAND.fullName, exportedAt: new Date().toISOString(), cars }, null, 2)],
      { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "infinity-fleet.json"; a.click();
    URL.revokeObjectURL(a.href); setMsg("⬇️ Fleet exported as infinity-fleet.json.");
  };

  const importJson = async (file: File) => {
    try {
      const fleet = normalizeFleet(JSON.parse(await file.text()));
      if (!fleet) { setMsg("⚠️ That file has no valid cars — nothing imported."); return; }
      persist(fleet, `⬆️ Imported ${fleet.length} cars (duplicates removed).`);
    } catch { setMsg("⚠️ Could not read that file — it must be fleet JSON."); }
  };

  const reset = () => {
    if (!window.confirm("Reset to the real Infinity fleet? Your edits on this device will be removed.")) return;
    setCars(resetFleet()); setDraft(blank()); setEditingId(null);
    setMsg("↩️ Reset to the real Infinity fleet (16 cars).");
  };

  const set = <K extends keyof Car>(k: K, v: Car[K]) => setDraft((d) => ({ ...d, [k]: v }));

  if (auth !== "in") {
    return (
      <main className="admin">
        <header className="nav">
          <a className="logo-wrap" href="/"><span className="logo">{BRAND.name}<span> RENT A CAR</span></span>
            <span className="logo-ar" lang="ar" dir="rtl">{BRAND.arabicName}</span></a>
          <nav><a href="/">← View website</a></nav>
        </header>
        <section className="section admin-login-wrap">
          <form className="admin-login" onSubmit={login}>
            <h2>🔐 Fleet Manager</h2>
            <p className="muted">Private — staff login only.</p>
            <label>Username
              <input required autoComplete="username" value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)} placeholder="Username" /></label>
            <label>Password
              <input required type="password" autoComplete="current-password" value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)} placeholder="Password" /></label>
            {loginError && <p className="admin-login-error" role="alert">{loginError}</p>}
            <button className="btn btn-primary" type="submit" disabled={auth === "checking"}>
              {auth === "checking" ? "Checking…" : "Log in"}</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="admin">
      <header className="nav">
        <a className="logo-wrap" href="/"><span className="logo">{BRAND.name}<span> RENT A CAR</span></span>
          <span className="logo-ar" lang="ar" dir="rtl">{BRAND.arabicName}</span></a>
        <nav><a href="/">← View website</a>{" "}
          <button className="btn btn-ghost" type="button" onClick={logout}>Log out</button></nav>
      </header>

      <section className="section admin-wrap">
        <h2>Fleet Manager</h2>
        <p className="admin-note">
          🔐 <strong>Private</strong> — this page needs a staff login and isn&apos;t linked from the public website.
          Changes save in <strong>this browser only</strong> (localStorage) and show on the website on this device;
          they don&apos;t sync to customers&apos; phones yet. Export JSON to back up / move the fleet.
          A database sync is the next step.
        </p>
        <p className="muted">{cars.length} cars · {availableCount} available · {cars.length - availableCount} unavailable
          {cars.length ? ` · from ${money(Math.min(...cars.filter(c => c.available).map(c => c.pricePerDay), ...cars.map(c => c.pricePerDay)))}/day` : ""}</p>
        {msg && <p className="admin-msg" role="status">{msg}</p>}

        <form className="admin-form" onSubmit={submit}>
          <h3>{editingId ? `Edit car` : "Add a car"}</h3>
          <div className="admin-grid">
            <label>Model year<input value={draft.year} onChange={(e) => set("year", e.target.value)} placeholder="2022+" /></label>
            <label>Car name<input required value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Nissan Sunny" /></label>
            <label>Price (AED/day)<input required type="number" min={1} step={5} value={draft.pricePerDay}
              onChange={(e) => set("pricePerDay", Number(e.target.value))} /></label>
            <label>Category
              <select value={draft.category} onChange={(e) => set("category", e.target.value as Category)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select></label>
            <label>Body shape
              <select value={draft.body} onChange={(e) => set("body", e.target.value as CarBody)}>
                {BODIES.map((b) => <option key={b}>{b}</option>)}
              </select></label>
            <label>Seats<input type="number" min={1} max={15} value={draft.seats} onChange={(e) => set("seats", Number(e.target.value))} /></label>
            <label>Bags<input type="number" min={0} max={10} value={draft.bags} onChange={(e) => set("bags", Number(e.target.value))} /></label>
            <label>Badge (optional)<input value={draft.deal ?? ""} onChange={(e) => set("deal", e.target.value || undefined)} placeholder="e.g. Best seller" /></label>
            <label>Colour<input type="color" value={draft.color} onChange={(e) => set("color", e.target.value)} /></label>
            <label className="admin-wide">Photo URL (optional — free stock photo, blank = artwork)
              <input type="url" value={draft.photo ?? ""} onChange={(e) => set("photo", e.target.value.trim() || undefined)}
                placeholder="https://images.unsplash.com/photo-…" /></label>
            <label className="admin-check"><input type="checkbox" checked={draft.available}
              onChange={(e) => set("available", e.target.checked)} /> Available for booking</label>
          </div>
          <div className="card-btns">
            <button className="btn btn-primary" type="submit">{editingId ? "Save changes" : "Add car"}</button>
            {editingId && <button className="btn btn-ghost" type="button"
              onClick={() => { setDraft(blank()); setEditingId(null); }}>Cancel edit</button>}
          </div>
        </form>

        <div className="admin-tools">
          <input className="admin-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="🔎 Search fleet…" />
          <button className="btn btn-ghost" onClick={exportJson}>⬇️ Export JSON</button>
          <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>⬆️ Import JSON</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void importJson(f); e.target.value = ""; }} />
          <button className="btn btn-ghost danger" onClick={reset}>↩️ Reset to real fleet</button>
        </div>

        <div className="admin-list">
          {shown.map((car) => (
            <div className={car.available ? "admin-row" : "admin-row off"} key={car.id}>
              <div className="admin-thumb" style={{ background: `linear-gradient(135deg, ${car.color}, ${car.color2})` }}>
                <CarPhoto car={car} />
              </div>
              <div className="admin-row-main">
                <strong>{car.name}</strong> <span className="cat">{car.year} · {car.category}</span>{" "}
                <span className={car.available ? "avail-badge on" : "avail-badge off"}>
                  {car.available ? "● Available" : "● Unavailable"}</span>
                <small>{car.seats} seats · {car.bags} bags · {car.transmission}</small>
              </div>
              <strong className="admin-price">{money(car.pricePerDay)}<small>/day</small></strong>
              <label className="admin-switch" title="Available for booking">
                <input type="checkbox" checked={car.available} onChange={() => toggle(car)} />
                <span>{car.available ? "On" : "Off"}</span>
              </label>
              <button className="btn btn-ghost" onClick={() => edit(car)}>Edit</button>
              <button className="btn btn-ghost danger" onClick={() => remove(car)}>Delete</button>
            </div>
          ))}
          {shown.length === 0 && <p className="empty">No cars match “{query}”.</p>}
        </div>

        <form className="admin-form" onSubmit={submitPassword}>
          <h3>🔐 Change password</h3>
          <div className="admin-grid">
            <label>Current password
              <input required type="password" autoComplete="current-password" value={pw.current}
                onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
            <label>New password (8+ characters)
              <input required type="password" autoComplete="new-password" value={pw.next}
                onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
            <label>Confirm new password
              <input required type="password" autoComplete="new-password" value={pw.confirm}
                onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></label>
          </div>
          <button className="btn btn-primary" type="submit">Change password</button>
          <p className="muted">Saved hashed on this device only — change it on each device you use.</p>
        </form>
      </section>
    </main>
  );
}
