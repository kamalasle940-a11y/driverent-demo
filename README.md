# DriveRent — car rental demo

Sixt-inspired (original branding/design) car rental demo. Next.js + TypeScript.

**Change the company:** edit `src/lib/config.ts` (name, tagline, phone, email, locations).
**Change cars/prices:** edit `src/lib/cars.ts`.

Features: location/date/time search, 12-car fleet with category filter + price sort,
car detail modal, 4-step booking (dates → extras → driver → review) with HST price
summary and confirmation code, bookings saved in localStorage (My bookings + cancel),
locations (Kitchener/Waterloo/Toronto/Pearson YKF/YYZ/Guelph), deals, why-us, FAQ.
No external images — cars are original SVG silhouettes. Demo only: no payments taken.

Run: `npm install && npm run dev` · Build: `npm run build`
