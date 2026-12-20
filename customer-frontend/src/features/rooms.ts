import type { Hotel, Room } from "@/data/hotels";
import { dayNumber } from "./dates";

export function availableRooms(room: Room, arrival: string, departure: string) {
  if (!arrival && !departure) return room.available;
  const start = dayNumber(arrival);
  const end = dayNumber(departure);
  if (!(end > start && end - start <= 30)) return 0;
  let available = room.available;
  for (let day = start; day < end; day++) {
    // Day zero (1970-01-01) was a Thursday.
    if (room.saturdayLimit !== undefined && (day + 4) % 7 === 6) {
      available = Math.min(available, room.saturdayLimit);
    }
  }
  return available;
}

export function fitsStay(
  hotel: Hotel,
  arrival: string,
  departure: string,
  guests: number,
  rooms: number,
) {
  // Fill the largest available rooms first to find the maximum possible capacity.
  const capacities = hotel.rooms
    .flatMap((room) =>
      Array<number>(availableRooms(room, arrival, departure)).fill(
        room.capacity,
      ),
    )
    .sort((a, b) => b - a);
  return (
    capacities.length >= rooms &&
    capacities.slice(0, rooms).reduce((sum, capacity) => sum + capacity, 0) >=
      guests
  );
}

export function roomSelection(
  hotel: Hotel,
  arrival: string,
  departure: string,
  quantities: Record<string, number>,
) {
  const lines = hotel.rooms.map((room) => {
    const requested = quantities[room.id] ?? 0;
    const count = Math.min(requested, availableRooms(room, arrival, departure));
    return { room, requested, count };
  });
  return {
    lines,
    partial: lines.some((line) => line.count < line.requested),
    count: lines.reduce((sum, line) => sum + line.count, 0),
    capacity: lines.reduce(
      (sum, line) => sum + line.count * line.room.capacity,
      0,
    ),
    nightly: lines.reduce(
      (sum, line) => sum + line.count * line.room.nightlyRate,
      0,
    ),
  };
}
