import type { GeoPoint } from './models/common.js';

/**
 * Splits a flat confidence area point list into individual closed polygon rings.
 *
 * The `confidenceArea` field from the API may encode multiple polygons in a flat array.
 * Do NOT treat the entire array as a single polygon ring.
 *
 * @example
 * const geo = await client.ipGeolocation.getWithConfidenceArea('1.1.1.1');
 * const polygons = splitIntoPolygons(geo.confidenceArea);
 * polygons.forEach((ring, i) => console.log(`Ring ${i + 1}: ${ring.length} points`));
 */
export function splitIntoPolygons(points: GeoPoint[]): GeoPoint[][] {
  if (!points?.length) return [];

  const polygons: GeoPoint[][] = [];
  let current: GeoPoint[] = [];

  for (const point of points) {
    if (current.length > 0) {
      const first = current[0];
      if (approxEqual(first.latitude, point.latitude) && approxEqual(first.longitude, point.longitude)) {
        current.push(point);
        if (current.length >= 4) polygons.push([...current]);
        current = [];
        continue;
      }
    }
    current.push(point);
  }

  // Handle unclosed trailing polygon
  if (current.length >= 3) {
    current.push(current[0]);
    polygons.push(current);
  }

  return polygons;
}

/** Returns true when the confidence area encodes more than one polygon. */
export function isMultiPolygon(points: GeoPoint[]): boolean {
  return splitIntoPolygons(points).length > 1;
}

function approxEqual(a: number, b: number): boolean {
  return Math.abs(a - b) < 1e-5;
}
