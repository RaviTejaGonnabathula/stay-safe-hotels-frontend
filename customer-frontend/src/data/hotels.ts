export type Room = {
  id: string;
  name: string;
  beds: string;
  capacity: number;
  nightlyRate: number;
  available: number;
  saturdayLimit?: number;
  amenities: string[];
};
export type Hotel = {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  distanceMiles: number;
  rating: number;
  image: string;
  amenities: string[];
  policies: string[];
  phone: string;
  rooms: Room[];
};

export const hotels: Hotel[] = [
  {
    id: "lakeview",
    name: "Lakeview House Chicago",
    city: "Chicago",
    state: "IL",
    address: "410 N Lakeshore Drive, Chicago, IL",
    distanceMiles: 1.8,
    rating: 4.8,
    image: "/lakeview.jpg",
    amenities: ["Breakfast", "Wi-Fi", "Accessible rooms"],
    policies: [
      "Check-in from 3:00 PM",
      "Quiet hours after 10:00 PM",
      "No smoking",
    ],
    phone: "+1 (312) 555-0148",
    rooms: [
      {
        id: "lake-king",
        name: "Lakeview King",
        beds: "1 king bed",
        capacity: 2,
        nightlyRate: 189,
        available: 3,
        amenities: ["Lake view", "Work desk"],
      },
      {
        id: "lake-family",
        name: "Family Suite",
        beds: "2 queen beds",
        capacity: 4,
        nightlyRate: 249,
        available: 2,
        saturdayLimit: 1,
        amenities: ["Sitting area", "Mini fridge"],
      },
    ],
  },
  {
    id: "garden",
    name: "The Garden Court",
    city: "Chicago",
    state: "IL",
    address: "825 W Randolph Street, Chicago, IL",
    distanceMiles: 3.4,
    rating: 4.6,
    image: "/garden.jpg",
    amenities: ["Wi-Fi", "Pet friendly", "Parking"],
    policies: [
      "Check-in from 4:00 PM",
      "Pets welcome with notice",
      "No smoking",
    ],
    phone: "+1 (312) 555-0182",
    rooms: [
      {
        id: "garden-queen",
        name: "Garden Queen",
        beds: "1 queen bed",
        capacity: 2,
        nightlyRate: 149,
        available: 5,
        amenities: ["Courtyard access", "Coffee station"],
      },
      {
        id: "garden-suite",
        name: "Garden Suite",
        beds: "1 king bed",
        capacity: 2,
        nightlyRate: 219,
        available: 1,
        amenities: ["Living room", "Soaking tub"],
      },
    ],
  },
  {
    id: "river",
    name: "River North Commons",
    city: "Chicago",
    state: "IL",
    address: "230 W Erie Street, Chicago, IL",
    distanceMiles: 4.7,
    rating: 4.4,
    image: "/river.jpg",
    amenities: ["Breakfast", "Wi-Fi", "Fitness room"],
    policies: [
      "Check-in from 3:00 PM",
      "Late arrival by arrangement",
      "No smoking",
    ],
    phone: "+1 (312) 555-0199",
    rooms: [
      {
        id: "river-queen",
        name: "City Queen",
        beds: "1 queen bed",
        capacity: 2,
        nightlyRate: 129,
        available: 4,
        amenities: ["City view", "Blackout shades"],
      },
    ],
  },
  {
    id: "oak",
    name: "Oak Park Retreat",
    city: "Oak Park",
    state: "IL",
    address: "101 Forest Avenue, Oak Park, IL",
    distanceMiles: 9.2,
    rating: 4.7,
    image: "/oak.jpg",
    amenities: ["Breakfast", "Parking", "Garden"],
    policies: ["Check-in from 2:00 PM", "Garden closes at dusk", "No smoking"],
    phone: "+1 (708) 555-0120",
    rooms: [
      {
        id: "oak-king",
        name: "Garden King",
        beds: "1 king bed",
        capacity: 2,
        nightlyRate: 175,
        available: 2,
        amenities: ["Garden view", "Fireplace"],
      },
    ],
  },
];

export function findHotel(id: string) {
  return hotels.find((hotel) => hotel.id === id);
}
