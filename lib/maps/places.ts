import "server-only";

import { defaultMapCenter, searchBounds, type LatLng, type Place } from "./config";

/**
 * Address search and reverse geocoding through Photon (komoot), which is
 * built on OpenStreetMap data. Calls go through our server, so visitors'
 * IP addresses are not passed on.
 *
 * LIMITATION: the public Photon server is free under a fair-use policy, with no
 * guaranteed uptime. Move to a paid or self-hosted instance if traffic grows.
 */
const PHOTON_URL = "https://photon.komoot.io";

/** Photon labels places in these languages; others get local names. */
const photonLanguages = new Set(["en", "de", "fr"]);

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    street?: string;
    housenumber?: string;
    city?: string;
    town?: string;
    village?: string;
    country?: string;
  };
}

function toPlace({ geometry, properties: p }: PhotonFeature): Place | null {
  const street = [p.street, p.housenumber].filter(Boolean).join(" ");
  const parts = [
    p.name && p.name !== p.street ? p.name : null,
    street || null,
    p.city ?? p.town ?? p.village ?? null,
  ].filter((part): part is string => Boolean(part));
  if (parts.length === 0) return null;
  const [lng, lat] = geometry.coordinates;
  return { label: [...new Set(parts)].join(", "), position: { lat, lng } };
}

async function photon(path: string, params: Record<string, string>, locale: string) {
  const url = new URL(path, PHOTON_URL);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  if (photonLanguages.has(locale)) url.searchParams.set("lang", locale);

  const response = await fetch(url, {
    headers: { "User-Agent": "towing-website/1.0" },
    // The public server sometimes takes several seconds.
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Photon answered ${response.status}`);
  const { features } = (await response.json()) as { features: PhotonFeature[] };
  return features
    .map(toPlace)
    .filter((place): place is Place => place !== null)
    // Different OpenStreetMap objects can share one label.
    .filter((place, index, all) => all.findIndex((other) => other.label === place.label) === index);
}

/** Addresses matching the text inside the search area, nearest to the business city first. */
export function searchPlaces(query: string, locale: string): Promise<Place[]> {
  return photon(
    "/api/",
    {
      q: query,
      limit: "6",
      lat: String(defaultMapCenter.lat),
      lon: String(defaultMapCenter.lng),
      // Only places inside the service area, nearest to the business first.
      bbox: `${searchBounds.west},${searchBounds.south},${searchBounds.east},${searchBounds.north}`,
    },
    locale,
  );
}

/** The nearest address to a map position. */
export async function placeAt(position: LatLng, locale: string): Promise<Place | null> {
  const [place] = await photon(
    "/reverse",
    { lat: String(position.lat), lon: String(position.lng), limit: "1" },
    locale,
  );
  return place ? { label: place.label, position } : null;
}
