# INFINITY RENT A CAR — أنفنتي لتأجير السيارات

Economy car rental website for INFINITY RENT A CAR, Abu Hail, 24th St, Dubai, UAE.
Open 24 hours · ★ 4.9 (51 Google reviews). Next.js + TypeScript.

**Change the company details:** edit `src/lib/config.ts` (name, Arabic name, phone,
WhatsApp, email, locations). Phone/WhatsApp/email are currently **placeholders**
(+971 …) — replace with the real numbers.
**Change cars/prices:** edit `src/lib/cars.ts`. Prices are realistic **demo AED/day**
rates to be confirmed with the company before taking real bookings.

Features: location/date/time search, 12-car Dubai economy fleet (Kia Picanto AED 65/day
→ Toyota Land Cruiser AED 450/day) with category filter + price sort, car detail modal,
4-step booking (dates → extras → driver → review) with 5% UAE VAT summary and
confirmation code, WhatsApp booking buttons, bookings saved in localStorage
(My bookings + cancel), locations (Abu Hail HQ, DXB Airport, Deira, Bur Dubai,
JLT/Marina, Sharjah), deals, why-us, FAQ. No external images — cars are original
SVG silhouettes. No payments taken online; pay at pickup.

Run: `npm install && npm run dev` · Build: `npm run build`
