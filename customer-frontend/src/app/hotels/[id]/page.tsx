import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findHotel } from "@/data/hotels";
import { RoomPicker } from "@/components/RoomPicker";
import { StatusBanner } from "@/components/StatusBanner";
import {
  readCriteria,
  searchHotels,
  searchQuery,
  validateSearch,
  type Query,
} from "@/features/search";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export default async function HotelPage({ params, searchParams }: Props) {
  const property = findHotel((await params).id);
  if (!property) notFound();
  const query = await searchParams;
  const criteria = readCriteria(query);
  const error = validateSearch(criteria);
  const back =
    searchQuery(criteria) + (query.more === "true" ? "&more=true" : "");
  const match =
    !error && searchHotels(criteria).find((item) => item.id === property.id);

  return (
    <main className="content">
      <Link tabIndex={0} className="text-link" href={"/search?" + back}>
        Back to search results
      </Link>
      <div className="detail-hero">
        <Image
          src={property.image}
          alt=""
          width={720}
          height={480}
          priority
          unoptimized
        />
        <div>
          <p className="eyebrow">
            {match && match.distanceMiles + " miles away · "}★ {property.rating}
          </p>
          <h1>{property.name}</h1>
          <p>{property.address}</p>
          <p className="muted">{property.phone} · Demo contact</p>
        </div>
      </div>
      <StatusBanner>
        Demonstration data — availability and rates are illustrative.
      </StatusBanner>
      <div className="detail-grid">
        <section>
          <h2>What to expect</h2>
          <div className="tag-row">
            {property.amenities.map((amenity) => (
              <span className="tag" key={amenity}>
                {amenity}
              </span>
            ))}
          </div>
          <h2>Policies</h2>
          <ul>
            {property.policies.map((policy) => (
              <li key={policy}>{policy}</li>
            ))}
          </ul>
        </section>
        {error ? (
          <StatusBanner tone="error">{error}</StatusBanner>
        ) : (
          <RoomPicker
            key={property.id + back}
            hotel={property}
            criteria={criteria}
          />
        )}
      </div>
    </main>
  );
}
