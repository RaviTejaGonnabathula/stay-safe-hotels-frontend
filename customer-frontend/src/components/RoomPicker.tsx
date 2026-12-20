"use client";

import { useState } from "react";
import type { Hotel } from "@/data/hotels";
import { roomSelection } from "@/features/rooms";
import { nightsBetween, type SearchCriteria } from "@/features/search";

export function RoomPicker({
  hotel,
  criteria,
}: {
  hotel: Hotel;
  criteria: SearchCriteria;
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [accepted, setAccepted] = useState(false);
  const { arrival, departure, guests, rooms } = criteria;
  const nights = nightsBetween(arrival, departure);
  const selection = roomSelection(hotel, arrival, departure, quantities);
  const requested = Object.values(quantities).reduce((sum, n) => sum + n, 0);
  const fits = selection.capacity >= guests && requested === rooms;
  return (
    <section className="room-section" aria-label="Room selection">
      <h2>Choose a room</h2>
      <p>
        {arrival} to {departure} · {guests} guests · {rooms}{" "}
        {rooms === 1 ? "room" : "rooms"}
      </p>
      {selection.lines.map(({ room, requested: quantity, count }) => (
        <article className="room-card" key={room.id}>
          <div>
            <h3>{room.name}</h3>
            <p>
              {room.beds} · Up to {room.capacity} guests
            </p>
            <div className="tag-row">
              {room.amenities.map((amenity) => (
                <span className="tag" key={amenity}>
                  {amenity}
                </span>
              ))}
            </div>
            {quantity > count && (
              <p role="alert">
                Only {count} of {quantity} available for all nights.
              </p>
            )}
          </div>
          <div className="room-price">
            <strong>${room.nightlyRate}</strong>
            <span>Illustrative / night</span>
            <label>
              Quantity
              <select
                aria-label={room.name + " quantity"}
                value={quantity}
                onChange={(event) => {
                  setQuantities({
                    ...quantities,
                    [room.id]: Number(event.target.value),
                  });
                  setAccepted(false);
                }}
              >
                {Array.from(
                  { length: rooms - requested + quantity + 1 },
                  (_, n) => (
                    <option key={n}>{n}</option>
                  ),
                )}
              </select>
            </label>
          </div>
        </article>
      ))}
      {fits && selection.partial && (
        <label className="checkbox">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          Accept partial availability for this demo ({selection.count} of{" "}
          {rooms} rooms)
        </label>
      )}
      <div role="status" className="status-banner">
        {requested < rooms ? (
          "Select " + (rooms - requested) + " more to see your summary."
        ) : !fits ? (
          "These rooms cannot accommodate all guests. Change your selection."
        ) : selection.partial && !accepted ? (
          "Review partial availability before continuing."
        ) : (
          <>
            <h3>Room selection summary</h3>
            {selection.lines
              .filter((line) => line.count > 0)
              .map(({ room, count }) => (
                <p key={room.id}>
                  {count} × {room.name}
                </p>
              ))}
            <p>
              Illustrative subtotal for {nights}{" "}
              {nights === 1 ? "night" : "nights"}:{" "}
              {(selection.nightly * nights).toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </p>
            <p>Demo only. No rooms have been reserved.</p>
          </>
        )}
      </div>
    </section>
  );
}
