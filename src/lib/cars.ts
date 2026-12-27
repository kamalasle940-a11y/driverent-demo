// Fleet — economy-focused Dubai rental cars.
// Prices are realistic DEMO rates in AED/day, to be confirmed
// with INFINITY RENT A CAR before taking real bookings.
export type Category = "Economy" | "Compact" | "Sedan" | "SUV" | "Luxury";
export interface Car {
  id: string; name: string; category: Category; pricePerDay: number;
  seats: number; bags: number; transmission: "Automatic" | "Manual";
  fuel: string; ac: boolean; body: "hatch" | "sedan" | "suv" | "sport" | "van";
  color: string; color2: string; deal?: string; features: string[]; mileage: string;
}
export const CARS: Car[] = [
  { id:"picanto", name:"Kia Picanto", category:"Economy", pricePerDay:65, seats:5, bags:1, transmission:"Automatic", fuel:"Petrol · very economical", ac:true, body:"hatch", color:"#ffb300", color2:"#ff5f00", deal:"Cheapest in Dubai", mileage:"250 km/day included", features:["Bluetooth","Rear sensors","USB charging","Easy parking"] },
  { id:"sunny", name:"Nissan Sunny", category:"Economy", pricePerDay:70, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · economical", ac:true, body:"sedan", color:"#e0e0e0", color2:"#616161", deal:"Best seller", mileage:"250 km/day included", features:["Big boot","Bluetooth","Cruise control","Rear camera"] },
  { id:"attrage", name:"Mitsubishi Attrage", category:"Economy", pricePerDay:70, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · very economical", ac:true, body:"sedan", color:"#4fc3f7", color2:"#1565c0", mileage:"250 km/day included", features:["Apple CarPlay","Rear camera","Keyless entry"] },
  { id:"yaris", name:"Toyota Yaris", category:"Compact", pricePerDay:80, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · economical", ac:true, body:"sedan", color:"#ef5350", color2:"#b71c1c", mileage:"250 km/day included", features:["Toyota reliability","Rear camera","Cruise control"] },
  { id:"accent", name:"Hyundai Accent", category:"Compact", pricePerDay:85, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol", ac:true, body:"sedan", color:"#90a4ae", color2:"#37474f", mileage:"250 km/day included", features:["Apple CarPlay","Android Auto","Rear camera"] },
  { id:"elantra", name:"Hyundai Elantra", category:"Sedan", pricePerDay:105, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"sedan", color:"#7e57c2", color2:"#311b92", mileage:"250 km/day included", features:["Touchscreen","Cruise control","Rear A/C vents"] },
  { id:"corolla", name:"Toyota Corolla", category:"Sedan", pricePerDay:110, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol · economical", ac:true, body:"sedan", color:"#fafafa", color2:"#9e9e9e", deal:"Most rented", mileage:"250 km/day included", features:["Adaptive cruise","Lane assist","Apple CarPlay"] },
  { id:"altima", name:"Nissan Altima", category:"Sedan", pricePerDay:160, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol", ac:true, body:"sedan", color:"#263238", color2:"#000000", mileage:"250 km/day included", features:["Leather seats","Blind-spot monitor","Remote start"] },
  { id:"camry", name:"Toyota Camry", category:"Sedan", pricePerDay:180, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol / Hybrid options", ac:true, body:"sedan", color:"#8d6e63", color2:"#3e2723", mileage:"250 km/day included", features:["Premium interior","Adaptive cruise","Wireless charging"] },
  { id:"pajero", name:"Mitsubishi Pajero", category:"SUV", pricePerDay:250, seats:7, bags:4, transmission:"Automatic", fuel:"Petrol · 4WD", ac:true, body:"suv", color:"#66bb6a", color2:"#1b5e20", deal:"7 seats · 4WD", mileage:"250 km/day included", features:["7 seats","4WD","Desert-trip ready","Roof rails"] },
  { id:"patrol", name:"Nissan Patrol", category:"Luxury", pricePerDay:400, seats:8, bags:5, transmission:"Automatic", fuel:"Petrol V8 · 4WD", ac:true, body:"suv", color:"#1e88e5", color2:"#0d47a1", mileage:"250 km/day included", features:["8 seats","Leather interior","360° camera","Premium audio"] },
  { id:"landcruiser", name:"Toyota Land Cruiser", category:"Luxury", pricePerDay:450, seats:7, bags:5, transmission:"Automatic", fuel:"Petrol V6 · 4WD", ac:true, body:"suv", color:"#ffb74d", color2:"#e65100", deal:"King of the road", mileage:"250 km/day included", features:["7 seats","4WD","Cool box","Adaptive cruise"] },
];
// Extras — demo AED prices, to confirm with the company.
export const EXTRAS = [
  { id:"insurance", name:"Full protection insurance", desc:"Zero excess — damage, theft & roadside covered", price:50, per:"day" },
  { id:"gps", name:"GPS navigation", desc:"Sat-nav with UAE maps (or use CarPlay free)", price:20, per:"day" },
  { id:"child", name:"Child seat", desc:"Infant, toddler or booster — fitted before pickup", price:25, per:"day" },
  { id:"driver", name:"Additional driver", desc:"Share the driving, fully insured", price:30, per:"day" },
  { id:"fuel", name:"Prepaid fuel tank", desc:"Return it empty, skip the petrol station", price:150, per:"trip" },
] as const;
