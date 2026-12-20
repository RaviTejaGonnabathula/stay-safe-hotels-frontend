import { describe, expect, it } from "vitest";
import { findHotel } from "@/data/hotels";
import { hotelToday } from "@/features/dates";
import { availableRooms, fitsStay, roomSelection } from "@/features/rooms";
import {
  initial,
  nearbyZip,
  nightsBetween,
  readCriteria,
  searchHotels,
  searchQuery,
  validateSearch,
  type SearchCriteria,
} from "@/features/search";

const today = "2027-01-01";
const stay = { ...initial, arrival: today, departure: "2027-01-03" };
const validate = (changes: Partial<SearchCriteria>) =>
  validateSearch({ ...stay, ...changes }, today);

describe("WEB-02: search validation", () => {
  it("uses the local hotel's day, even when UTC is already tomorrow", () => {
    expect(hotelToday(new Date("2027-01-02T05:59:00Z"))).toBe(today);
    expect(hotelToday(new Date("2027-01-02T06:00:00Z"))).toBe("2027-01-02");
  });

  it.each([
    ["2027-01-01", 0, "at least 1"],
    ["2027-01-02", 1, null],
    ["2027-01-31", 30, null],
    ["2027-02-01", 31, "30 nights"],
  ] as const)("checks departure %s (%i nights)", (departure, nights, error) => {
    expect(nightsBetween(today, departure)).toBe(nights);
    if (error) expect(validate({ departure })).toContain(error);
    else expect(validate({ departure })).toBeNull();
  });

  it("allows arrival 365 days ahead, but not 366", () => {
    expect(
      validate({ arrival: "2028-01-01", departure: "2028-01-03" }),
    ).toBeNull();
    expect(
      validate({ arrival: "2028-01-02", departure: "2028-01-03" }),
    ).toContain("365");
  });

  it("counts calendar days across DST and leap day", () => {
    expect(nightsBetween("2027-03-13", "2027-03-15")).toBe(2);
    expect(nightsBetween("2027-11-06", "2027-11-08")).toBe(2);
    expect(nightsBetween("2028-02-28", "2028-03-01")).toBe(2);
  });

  it.each([
    [{ destination: " " }, "city or ZIP"],
    [{ arrival: "" }, "Choose arrival"],
    [{ departure: "" }, "Choose arrival"],
    [{ departure: "not-a-date" }, "valid calendar"],
    [{ arrival: "2027-02-29" }, "valid calendar"],
    [{ arrival: "2026-12-31" }, "past"],
    [{ departure: "2026-12-31" }, "at least 1"],
    [{ guests: 1, rooms: 2 }, "one guest per room"],
  ] as const)("rejects %j", (change, message) => {
    expect(validate(change)).toContain(message);
  });

  it.each([0, -1, 1.5, 9, NaN, Infinity])("rejects %s guests", (guests) => {
    expect(validate({ guests })).toContain("guests");
  });
  it.each([0, -1, 1.5, 4, NaN, Infinity])("rejects %s rooms", (rooms) => {
    expect(validate({ rooms })).toContain("rooms");
  });
  it("accepts minimum and maximum party sizes", () => {
    expect(validate({ guests: 1, rooms: 1 })).toBeNull();
    expect(validate({ guests: 8, rooms: 3 })).toBeNull();
  });
});

describe("WEB-01: local discovery", () => {
  const ids = (changes: Partial<SearchCriteria>) =>
    searchHotels({ ...stay, ...changes }).map((hotel) => hotel.id);

  it("trims city input, handles state and case, and excludes other cities", () => {
    expect(ids({ destination: " CHICAGO, il " })).toEqual([
      "lakeview",
      "garden",
      "river",
    ]);
    expect(ids({ destination: "oak park" })).toEqual(["oak"]);
  });
  it("matches hotel names and returns no matches for unknown destinations", () => {
    expect(ids({ destination: "the garden court" })).toEqual(["garden"]);
    expect(ids({ destination: "99999" })).toEqual([]);
    expect(ids({ destination: "Boston" })).toEqual([]);
    expect(ids({ destination: " " })).toEqual([]);
  });
  it("ranks ZIP matches by miles without mutating subsequent searches", () => {
    expect(ids({ destination: "60607" })).toEqual([
      "garden",
      "river",
      "lakeview",
      "oak",
    ]);
    expect(ids({ destination: "60301" })[0]).toBe("oak");
    expect(searchHotels(stay).map((h) => h.distanceMiles)).toEqual([
      1.8, 3.4, 4.7,
    ]);
  });
  it("only suggests a ZIP within the demonstration area", () => {
    expect(nearbyZip(41.877, -87.65)).toBe("60607");
    expect(nearbyZip(0, 0)).toBeUndefined();
  });
  it("combines filters with occupancy without relaxing the search", () => {
    expect(ids({ breakfast: true })).toEqual(["lakeview", "river"]);
    expect(ids({ accessible: true, breakfast: true })).toEqual(["lakeview"]);
    expect(ids({ accessible: true, destination: "Oak Park" })).toEqual([]);
    expect(ids({ guests: 4 })).toEqual(["lakeview"]);
    expect(ids({ guests: 5 })).toEqual([]);
  });
  it("keeps dates, room needs and filters in shareable URLs", () => {
    const criteria = {
      ...stay,
      destination: "Oak Park",
      accessible: true,
      breakfast: true,
      rooms: 2,
    };
    expect(
      readCriteria(
        Object.fromEntries(new URLSearchParams(searchQuery(criteria))),
      ),
    ).toEqual(criteria);
  });
  it("does not silently accept malformed party sizes in URLs", () => {
    expect(
      validate(
        readCriteria({
          ...Object.fromEntries(new URLSearchParams(searchQuery(stay))),
          guests: "two",
        }),
      ),
    ).toContain("guests");
  });
});

describe("WEB-02: nightly inventory and mixed rooms", () => {
  const lake = findHotel("lakeview")!;
  const suite = lake.rooms.find((room) => room.id === "lake-family")!;
  it("uses the minimum across nights, excluding the departure date", () => {
    expect(availableRooms(suite, "2027-01-01", "2027-01-02")).toBe(2);
    expect(availableRooms(suite, "2027-01-01", "2027-01-03")).toBe(1);
  });
  it("combines room types and respects the capacity of remaining rooms", () => {
    expect(fitsStay(lake, stay.arrival, stay.departure, 6, 2)).toBe(true);
    expect(fitsStay(lake, stay.arrival, stay.departure, 7, 2)).toBe(false);
    expect(fitsStay(lake, stay.arrival, "2027-01-02", 8, 2)).toBe(true);
    expect(
      searchHotels({ ...stay, guests: 6, rooms: 2 }).map((h) => h.id),
    ).toEqual(["lakeview"]);
  });
  it("flags partial availability and prices only rooms available the whole stay", () => {
    const selection = roomSelection(lake, stay.arrival, stay.departure, {
      "lake-king": 1,
      "lake-family": 2,
    });
    expect(selection).toMatchObject({
      partial: true,
      count: 2,
      capacity: 6,
      nightly: 438,
    });
    expect(selection.lines[1]).toMatchObject({ requested: 2, count: 1 });
  });
});
