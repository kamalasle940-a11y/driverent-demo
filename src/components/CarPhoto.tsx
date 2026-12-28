"use client";
import { useState } from "react";
import type { Car } from "@/lib/cars";
import CarArt from "./CarArt";

/** Stock photo with SVG-art fallback if the image fails to load. */
export default function CarPhoto({ car, large }: { car: Car; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (!car.photo || failed) return <CarArt car={car} large={large} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={car.photo} alt={car.name} loading={large ? "eager" : "lazy"}
      className="car-photo" onError={() => setFailed(true)} />
  );
}
