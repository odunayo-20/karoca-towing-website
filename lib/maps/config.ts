export interface LatLng {
  lat: number;
  lng: number;
}

/** A searchable address and where it is. */
export interface Place {
  label: string;
  position: LatLng;
}

/** Free vector map tiles from OpenFreeMap (OpenStreetMap data); no API key needed. */
export const mapStyleUrl = "https://tiles.openfreemap.org/styles/liberty";

/** Where the map opens before a location is known: the business city, Rijeka. */
export const defaultMapCenter: LatLng = { lat: 45.3271, lng: 14.4422 };

export const overviewZoom = 12;
export const streetZoom = 17;

/** A device position less precise than this asks the customer to check the pin. */
export const gpsAccuracyWarningMeters = 100;

/** Wait this long after the map stops moving before looking up the address. */
export const reverseGeocodeDelayMs = 400;

/**
 * Address search only returns places inside this box (Croatia and a little around
 * it), so a search for "Rijeka" never offers Larnaca or London.
 * DEFAULT until the owner confirms the service area; widen or narrow it here.
 */
export const searchBounds = { west: 13.4, south: 42.3, east: 19.6, north: 46.6 };
