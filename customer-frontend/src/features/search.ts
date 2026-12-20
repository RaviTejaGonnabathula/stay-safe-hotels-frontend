import { hotels, type Hotel } from "@/data/hotels";
import { hotelToday, nightsBetween } from "./dates";
import { fitsStay } from "./rooms";

export { nightsBetween } from "./dates";

export type SearchCriteria = {
  destination: string;
  arrival: string;
  departure: string;
  guests: number;
  rooms: number;
  accessible: boolean;
  breakfast?: boolean;
};

export const initial: SearchCriteria = {
  destination: "Chicago",
  arrival: "",
  departure: "",
  guests: 2,
  rooms: 1,
  accessible: false,
};

export type Query = Record<string, string | string[] | undefined>;

export function readCriteria(params: Query): SearchCriteria {
  if (Object.keys(params).length === 0) {
    const arrival = hotelToday();
    const departure = new Date(arrival);
    departure.setUTCDate(departure.getUTCDate() + 1);
    return {
      ...initial,
      arrival,
      departure: departure.toISOString().slice(0, 10),
    };
  }
  return {
    destination: String(params.destination ?? initial.destination).trim(),
    arrival: String(params.arrival ?? ""),
    departure: String(params.departure ?? ""),
    guests: Number(params.guests ?? initial.guests),
    rooms: Number(params.rooms ?? initial.rooms),
    accessible: params.accessible === "true",
    breakfast: params.breakfast === "true",
  };
}

export function searchQuery(criteria: SearchCriteria) {
  const query = new URLSearchParams({
    destination: criteria.destination.trim(),
    arrival: criteria.arrival,
    departure: criteria.departure,
    guests: String(criteria.guests),
    rooms: String(criteria.rooms),
  });
  if (criteria.accessible) query.set("accessible", "true");
  if (criteria.breakfast) query.set("breakfast", "true");
  return query.toString();
}

export function validateSearch(criteria: SearchCriteria, today = hotelToday()) {
  const { destination, arrival, departure, guests, rooms } = criteria;
  if (!destination.trim()) return "Enter a city or ZIP code.";
  if (!arrival || !departure) return "Choose arrival and departure dates.";
  const nights = nightsBetween(arrival, departure);
  if (!Number.isFinite(nights)) return "Enter valid calendar dates.";
  if (arrival < today) return "Arrival cannot be in the past.";
  if (nightsBetween(today, arrival) > 365)
    return "Choose an arrival within 365 days.";
  if (nights < 1) return "Your stay must be at least 1 night.";
  if (nights > 30) return "Choose a stay of 30 nights or fewer.";
  if (!Number.isInteger(guests) || guests < 1 || guests > 8)
    return "Choose between 1 and 8 guests.";
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > 3)
    return "Choose between 1 and 3 rooms.";
  if (guests < rooms) return "Choose at least one guest per room.";
  return null;
}

// Distances are illustrative miles from the ZIP center to each local fixture.
const areas = [
  {
    zip: "60601",
    lat: 41.886,
    lon: -87.62,
    miles: { lakeview: 1.8, garden: 3.4, river: 4.7, oak: 9.2 },
  },
  {
    zip: "60611",
    lat: 41.895,
    lon: -87.62,
    miles: { lakeview: 0.4, garden: 2.8, river: 1.1, oak: 10 },
  },
  {
    zip: "60607",
    lat: 41.877,
    lon: -87.65,
    miles: { lakeview: 3, garden: 0.5, river: 2.2, oak: 7 },
  },
  {
    zip: "60654",
    lat: 41.892,
    lon: -87.636,
    miles: { lakeview: 1.1, garden: 1.6, river: 0.3, oak: 9 },
  },
  {
    zip: "60301",
    lat: 41.888,
    lon: -87.799,
    miles: { lakeview: 10, garden: 7, river: 9, oak: 0.2 },
  },
];

export function nearbyZip(latitude: number, longitude: number) {
  let closest: string | undefined;
  let distance = 15;
  for (const area of areas) {
    const miles = Math.hypot(
      (latitude - area.lat) * 69,
      (longitude - area.lon) * 51,
    );
    if (miles < distance) {
      closest = area.zip;
      distance = miles;
    }
  }
  return closest;
}

export function searchHotels(criteria: SearchCriteria): Hotel[] {
  const query = criteria.destination
    .trim()
    .toLowerCase()
    .replace(/,?\s+il$/, "");
  if (!query) return [];
  const area = areas.find((area) => area.zip === query);
  return hotels
    .filter(
      (hotel) =>
        area ||
        hotel.city.toLowerCase() === query ||
        hotel.name.toLowerCase() === query,
    )
    .filter(
      (hotel) =>
        !criteria.accessible || hotel.amenities.includes("Accessible rooms"),
    )
    .filter(
      (hotel) => !criteria.breakfast || hotel.amenities.includes("Breakfast"),
    )
    .filter((hotel) =>
      fitsStay(
        hotel,
        criteria.arrival,
        criteria.departure,
        criteria.guests,
        criteria.rooms,
      ),
    )
    .map((hotel) => {
      if (!area) return hotel;
      const miles: Record<string, number> = area.miles;
      return { ...hotel, distanceMiles: miles[hotel.id] };
    })
    .sort((a, b) => a.distanceMiles - b.distanceMiles);
}
