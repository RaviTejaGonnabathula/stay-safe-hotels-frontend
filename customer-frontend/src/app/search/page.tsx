import Link from "next/link";
import { HotelCard } from "@/components/HotelCard";
import { SearchForm } from "@/components/SearchForm";
import { StatusBanner } from "@/components/StatusBanner";
import {
  readCriteria,
  searchHotels,
  searchQuery,
  validateSearch,
  type Query,
} from "@/features/search";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const params = await searchParams;
  const criteria = readCriteria(params);
  const error = validateSearch(criteria);
  const results = error ? [] : searchHotels(criteria);
  const query = searchQuery(criteria);
  const expanded = params.more === "true";
  const visible = expanded ? results : results.slice(0, 3);
  const currentQuery = query + (expanded ? "&more=true" : "");

  return (
    <main className="content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Local demonstration search</p>
          <h1>Hotels near {criteria.destination}</h1>
          {!error && (
            <p role="status">
              Showing {visible.length} of {results.length} · Nearest first
            </p>
          )}
        </div>
      </div>
      <div className="results-layout">
        <aside className="filter-panel">
          <h2>Search again</h2>
          <SearchForm key={query} defaults={criteria} />
        </aside>
        <section aria-label="Search results" className="results-list">
          {error ? (
            <StatusBanner tone="error">{error}</StatusBanner>
          ) : !results.length ? (
            <StatusBanner>
              No hotels match all your filters. Would you like to change them?
            </StatusBanner>
          ) : (
            visible.map((hotel) => (
              <HotelCard hotel={hotel} key={hotel.id} query={currentQuery} />
            ))
          )}
          {visible.length < results.length && (
            <Link
              tabIndex={0}
              className="text-link"
              scroll={false}
              href={"/search?" + query + "&more=true"}
            >
              Show more hotels
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}
