import Image from "next/image";
import Link from "next/link";
import type { Hotel } from "@/data/hotels";

export function HotelCard({ hotel, query }: { hotel: Hotel; query: string }) {
  return (
    <article className="hotel-card">
      <Image src={hotel.image} alt="" width={480} height={320} unoptimized />
      <div className="hotel-card-content">
        <div className="eyebrow">
          {hotel.distanceMiles} miles away · ★ {hotel.rating}
        </div>
        <h2>{hotel.name}</h2>
        <p>
          {hotel.city}, {hotel.state}
        </p>
        <div className="tag-row">
          {hotel.amenities.map((amenity) => (
            <span className="tag" key={amenity}>
              {amenity}
            </span>
          ))}
        </div>
        <Link
          tabIndex={0}
          className="text-link"
          href={"/hotels/" + hotel.id + "?" + query}
          aria-label={"View hotel: " + hotel.name}
        >
          View hotel <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}
