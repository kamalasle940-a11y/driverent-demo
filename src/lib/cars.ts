// REAL fleet — INFINITY RENT A CAR, Dubai (from the company's own system,
// deduplicated 2026-12-28). Prices are AED/day. The /admin Fleet Manager
// can override this list per-browser via localStorage (see src/lib/fleet.ts).
export type Category = "Economy" | "Compact" | "Sedan" | "SUV" | "Luxury" | "VIP";
export const CATEGORIES: Category[] = ["Economy", "Compact", "Sedan", "SUV", "Luxury", "VIP"];
export type CarBody = "hatch" | "sedan" | "suv" | "sport" | "van";
export interface Car {
  id: string; name: string; category: Category; pricePerDay: number;
  seats: number; bags: number; transmission: "Automatic" | "Manual";
  fuel: string; ac: boolean; body: CarBody;
  color: string; color2: string; deal?: string; features: string[]; mileage: string;
  available: boolean;
}
const M = "250 km/day included";
export const CARS: Car[] = [
  { id:"kia-picanto", name:"Kia Picanto", category:"Economy", pricePerDay:50, seats:5, bags:1, transmission:"Automatic", fuel:"Petrol · very economical", ac:true, body:"hatch", color:"#ffb300", color2:"#ff5f00", deal:"Cheapest in Dubai", mileage:M, available:true, features:["Bluetooth","Rear sensors","USB charging","Easy parking"] },
  { id:"hyundai-accent", name:"Hyundai Accent", category:"Economy", pricePerDay:50, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · economical", ac:true, body:"sedan", color:"#90a4ae", color2:"#37474f", deal:"Best value", mileage:M, available:true, features:["Apple CarPlay","Android Auto","Rear camera"] },
  { id:"nissan-micra", name:"Nissan Micra", category:"Economy", pricePerDay:50, seats:5, bags:1, transmission:"Automatic", fuel:"Petrol · very economical", ac:true, body:"hatch", color:"#4fc3f7", color2:"#01579b", mileage:M, available:true, features:["Bluetooth","Easy parking","USB charging"] },
  { id:"mitsubishi-attrage", name:"Mitsubishi Attrage", category:"Economy", pricePerDay:60, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · very economical", ac:true, body:"sedan", color:"#26a69a", color2:"#004d40", mileage:M, available:true, features:["Apple CarPlay","Rear camera","Keyless entry"] },
  { id:"nissan-sunny", name:"Nissan Sunny", category:"Economy", pricePerDay:60, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · economical", ac:true, body:"sedan", color:"#e0e0e0", color2:"#616161", deal:"Best seller", mileage:M, available:true, features:["Big boot","Bluetooth","Cruise control","Rear camera"] },
  { id:"hyundai-elantra", name:"Hyundai Elantra", category:"Sedan", pricePerDay:70, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"sedan", color:"#7e57c2", color2:"#311b92", mileage:M, available:true, features:["Touchscreen","Cruise control","Rear A/C vents"] },
  { id:"nissan-altima", name:"Nissan Altima", category:"Sedan", pricePerDay:80, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"sedan", color:"#455a64", color2:"#102027", mileage:M, available:true, features:["Comfort seats","Blind-spot monitor","Remote start"] },
  { id:"kia-k5", name:"Kia K5", category:"Sedan", pricePerDay:95, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"sedan", color:"#ef5350", color2:"#7f0000", deal:"Sporty sedan", mileage:M, available:true, features:["Apple CarPlay","Adaptive cruise","Rear camera"] },
  { id:"hyundai-creta", name:"Hyundai Creta", category:"SUV", pricePerDay:100, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"suv", color:"#66bb6a", color2:"#1b5e20", mileage:M, available:true, features:["High seating","Rear camera","Cruise control"] },
  { id:"nissan-magnite", name:"Nissan Magnite", category:"SUV", pricePerDay:110, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · economical", ac:true, body:"suv", color:"#ffa726", color2:"#e65100", mileage:M, available:true, features:["360° camera","Apple CarPlay","High seating"] },
  { id:"hyundai-tucson", name:"Hyundai Tucson", category:"SUV", pricePerDay:115, seats:5, bags:4, transmission:"Automatic", fuel:"Petrol", ac:true, body:"suv", color:"#42a5f5", color2:"#0d47a1", mileage:M, available:true, features:["Big boot","Adaptive cruise","Rear A/C vents"] },
  { id:"mitsubishi-xpander", name:"Mitsubishi Xpander", category:"SUV", pricePerDay:120, seats:7, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"van", color:"#ab47bc", color2:"#4a148c", deal:"7 seats", mileage:M, available:true, features:["7 seats","Family size","Rear A/C vents"] },
  { id:"mitsubishi-pajero", name:"Mitsubishi Pajero", category:"SUV", pricePerDay:150, seats:7, bags:4, transmission:"Automatic", fuel:"Petrol · 4WD", ac:true, body:"suv", color:"#8d6e63", color2:"#3e2723", deal:"7 seats · 4WD", mileage:M, available:true, features:["7 seats","4WD","Desert-trip ready"] },
  { id:"toyota-land-cruiser", name:"Toyota Land Cruiser", category:"Luxury", pricePerDay:200, seats:7, bags:5, transmission:"Automatic", fuel:"Petrol · 4WD", ac:true, body:"suv", color:"#ffb74d", color2:"#bf360c", deal:"King of the road", mileage:M, available:true, features:["7 seats","4WD","Cool box","Adaptive cruise"] },
  { id:"nissan-patrol-platinum", name:"Nissan Patrol Platinum", category:"VIP", pricePerDay:800, seats:8, bags:5, transmission:"Automatic", fuel:"Petrol V8 · 4WD", ac:true, body:"suv", color:"#1e88e5", color2:"#0d1b4c", deal:"VIP · Platinum", mileage:M, available:true, features:["8 seats","Leather interior","360° camera","Premium audio"] },
  { id:"range-rover-vip", name:"Range Rover VIP", category:"VIP", pricePerDay:1000, seats:5, bags:4, transmission:"Automatic", fuel:"Petrol · 4WD", ac:true, body:"suv", color:"#212121", color2:"#000000", deal:"VIP", mileage:M, available:true, features:["VIP interior","Air suspension","Premium audio","Panoramic roof"] },
];
export const EXTRAS = [
  { id:"insurance", name:"Full protection insurance", desc:"Zero excess — damage, theft & roadside covered", price:50, per:"day" },
  { id:"gps", name:"GPS navigation", desc:"Sat-nav with UAE maps (or use CarPlay free)", price:20, per:"day" },
  { id:"child", name:"Child seat", desc:"Infant, toddler or booster — fitted before pickup", price:25, per:"day" },
  { id:"driver", name:"Additional driver", desc:"Share the driving, fully insured", price:30, per:"day" },
  { id:"fuel", name:"Prepaid fuel tank", desc:"Return it empty, skip the petrol station", price:150, per:"trip" },
] as const;
