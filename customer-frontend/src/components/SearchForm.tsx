"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "./Button";
import { StatusBanner } from "./StatusBanner";
import {
  initial,
  nearbyZip,
  searchQuery,
  validateSearch,
  type SearchCriteria,
} from "@/features/search";

export function SearchForm({
  defaults = initial,
}: {
  defaults?: SearchCriteria;
}) {
  const [criteria, setCriteria] = useState(defaults);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const router = useRouter();
  // An edit made before React attaches its handlers can be lost on the next keystroke.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  function update(changes: Partial<SearchCriteria>) {
    setCriteria((current) => ({ ...current, ...changes }));
    setError(null);
  }

  function locate() {
    function unavailable() {
      setLocating(false);
      setError("Location unavailable. Enter a city or ZIP code instead.");
    }
    if (!navigator.geolocation) return unavailable();
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const zip = nearbyZip(coords.latitude, coords.longitude);
        if (!zip) return unavailable();
        update({ destination: zip });
        setLocating(false);
      },
      unavailable,
      { timeout: 5000 },
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const message = validateSearch(criteria);
    setError(message);
    if (!message) router.push("/search?" + searchQuery(criteria));
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={!ready} className="search-form">
        <label>
          Destination
          <input
            value={criteria.destination}
            placeholder="City or ZIP code"
            disabled={locating}
            onChange={(event) => update({ destination: event.target.value })}
          />
        </label>
        <small>Try Chicago, Oak Park or ZIP 60607.</small>
        <button
          type="button"
          className="locate text-link"
          disabled={locating}
          onClick={locate}
        >
          {locating ? "Finding your location…" : "Use my location"}
        </button>
        <div className="field-grid dates">
          <label>
            Arrival
            <input
              type="date"
              value={criteria.arrival}
              onChange={(event) => update({ arrival: event.target.value })}
            />
          </label>
          <label>
            Departure
            <input
              type="date"
              value={criteria.departure}
              onChange={(event) => update({ departure: event.target.value })}
            />
          </label>
        </div>
        <div className="field-grid">
          <label>
            Guests
            <select
              value={criteria.guests}
              onChange={(event) =>
                update({ guests: Number(event.target.value) })
              }
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Rooms
            <select
              value={criteria.rooms}
              onChange={(event) =>
                update({ rooms: Number(event.target.value) })
              }
            >
              {[1, 2, 3].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={criteria.accessible}
            onChange={(event) => update({ accessible: event.target.checked })}
          />{" "}
          Accessible rooms
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={!!criteria.breakfast}
            onChange={(event) => update({ breakfast: event.target.checked })}
          />{" "}
          Breakfast included
        </label>
        {error && <StatusBanner tone="error">{error}</StatusBanner>}
        <Button type="submit" disabled={locating}>
          Find a hotel
        </Button>
      </fieldset>
    </form>
  );
}
