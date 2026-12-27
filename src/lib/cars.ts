export type Category = "Economy" | "Compact" | "Sedan" | "SUV" | "Luxury" | "Van";
export interface Car {
  id: string; name: string; category: Category; pricePerDay: number;
  seats: number; bags: number; transmission: "Automatic" | "Manual";
  fuel: string; ac: boolean; body: "hatch" | "sedan" | "suv" | "sport" | "van";
  color: string; color2: string; deal?: string; features: string[]; mileage: string;
}
export const CARS: Car[] = [
  { id:"spark", name:"Chevy Spark", category:"Economy", pricePerDay:39, seats:4, bags:1, transmission:"Automatic", fuel:"Petrol · 6.5L/100km", ac:true, body:"hatch", color:"#ffb300", color2:"#ff5f00", deal:"-20% this week", mileage:"Unlimited km", features:["Bluetooth","Rear camera","Cruise control","USB charging"] },
  { id:"rio", name:"Kia Rio", category:"Economy", pricePerDay:42, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · 6.8L/100km", ac:true, body:"hatch", color:"#4fc3f7", color2:"#1565c0", mileage:"Unlimited km", features:["Apple CarPlay","Android Auto","Rear camera"] },
  { id:"corolla", name:"Toyota Corolla", category:"Compact", pricePerDay:54, seats:5, bags:2, transmission:"Automatic", fuel:"Hybrid · 4.7L/100km", ac:true, body:"sedan", color:"#e0e0e0", color2:"#616161", deal:"Best seller", mileage:"Unlimited km", features:["Hybrid","Adaptive cruise","Lane assist","CarPlay"] },
  { id:"civic", name:"Honda Civic", category:"Compact", pricePerDay:57, seats:5, bags:2, transmission:"Automatic", fuel:"Petrol · 6.9L/100km", ac:true, body:"sedan", color:"#ef5350", color2:"#b71c1c", mileage:"Unlimited km", features:["Heated seats","Remote start","CarPlay"] },
  { id:"camry", name:"Toyota Camry", category:"Sedan", pricePerDay:69, seats:5, bags:3, transmission:"Automatic", fuel:"Hybrid · 5.1L/100km", ac:true, body:"sedan", color:"#263238", color2:"#000000", mileage:"Unlimited km", features:["Leather seats","Blind-spot monitor","Wireless charging"] },
  { id:"sonata", name:"Hyundai Sonata", category:"Sedan", pricePerDay:66, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol · 7.4L/100km", ac:true, body:"sedan", color:"#7e57c2", color2:"#311b92", mileage:"Unlimited km", features:["Panoramic screen","Heated steering","CarPlay"] },
  { id:"rav4", name:"Toyota RAV4", category:"SUV", pricePerDay:79, seats:5, bags:4, transmission:"Automatic", fuel:"Hybrid AWD · 6.0L/100km", ac:true, body:"suv", color:"#66bb6a", color2:"#1b5e20", deal:"AWD · winter ready", mileage:"Unlimited km", features:["All-wheel drive","Winter tires","Roof rails","Power liftgate"] },
  { id:"crv", name:"Honda CR-V", category:"SUV", pricePerDay:82, seats:5, bags:4, transmission:"Automatic", fuel:"Petrol AWD · 8.1L/100km", ac:true, body:"suv", color:"#90a4ae", color2:"#37474f", mileage:"Unlimited km", features:["All-wheel drive","Heated seats","Huge cargo space"] },
  { id:"highlander", name:"Toyota Highlander", category:"SUV", pricePerDay:104, seats:7, bags:5, transmission:"Automatic", fuel:"Hybrid AWD · 6.7L/100km", ac:true, body:"suv", color:"#8d6e63", color2:"#3e2723", mileage:"Unlimited km", features:["7 seats","All-wheel drive","3-zone climate"] },
  { id:"model3", name:"Tesla Model 3", category:"Luxury", pricePerDay:119, seats:5, bags:3, transmission:"Automatic", fuel:"Electric · 438 km range", ac:true, body:"sport", color:"#fafafa", color2:"#9e9e9e", deal:"Electric", mileage:"Unlimited km", features:["Autopilot","15\" touchscreen","Supercharging","Glass roof"] },
  { id:"bmw3", name:"BMW 3 Series", category:"Luxury", pricePerDay:139, seats:5, bags:3, transmission:"Automatic", fuel:"Petrol · 255 hp", ac:true, body:"sport", color:"#1e88e5", color2:"#0d47a1", mileage:"300 km/day included", features:["Leather interior","Sport mode","Parking assist","Harman Kardon audio"] },
  { id:"caravan", name:"Chrysler Pacifica", category:"Van", pricePerDay:99, seats:7, bags:6, transmission:"Automatic", fuel:"Petrol · 9.4L/100km", ac:true, body:"van", color:"#ffb74d", color2:"#e65100", mileage:"Unlimited km", features:["7 seats","Sliding doors","Stow 'n Go seats","Rear entertainment"] },
];
export const EXTRAS = [
  { id:"insurance", name:"Full protection insurance", desc:"$0 deductible — damage, theft & roadside covered", price:19, per:"day" },
  { id:"gps", name:"GPS navigation", desc:"Sat-nav with live traffic (or use CarPlay free)", price:8, per:"day" },
  { id:"child", name:"Child seat", desc:"Infant, toddler or booster — fitted before pickup", price:9, per:"day" },
  { id:"driver", name:"Additional driver", desc:"Share the driving, fully insured", price:12, per:"day" },
  { id:"fuel", name:"Prepaid fuel tank", desc:"Return it empty, skip the gas station", price:65, per:"trip" },
] as const;
