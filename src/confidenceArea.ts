export interface ConfidencePoint {
  latitude: number | null;
  longitude: number | null;
}

/**
 * Split a flat confidence-area point list into closed polygon rings.
 *
 * The `confidenceArea` field may encode several polygons in one array.
 * Do not treat the whole array as a single ring.
 *
 * @example
 * const geo = await client.ipGeolocation.getWithConfidenceArea();
 * const polygons = splitIntoPolygons(geo.confidenceArea);
 * polygons.forEach((ring, i) => console.log(`Ring ${i + 1}: ${ring.length} points`));
 */
export function splitIntoPolygons(points: readonly ConfidencePoint[] | null | undefined): ConfidencePoint[][] {
  if (!points?.length) return [];

  const polygons: ConfidencePoint[][] = [];
  let current: ConfidencePoint[] = [];

  for (const point of points) {
    if (current.length > 0) {
      const first = current[0]!;
      if (approxEqual(first.latitude, point.latitude) && approxEqual(first.longitude, point.longitude)) {
        current.push(point);
        if (current.length >= 4) polygons.push([...current]);
        current = [];
        continue;
      }
    }
    current.push(point);
  }

  if (current.length >= 3) {
    current.push(current[0]!);
    polygons.push(current);
  }

  return polygons;
}

/** True when the confidence area encodes more than one polygon. */
export function isMultiPolygon(points: readonly ConfidencePoint[] | null | undefined): boolean {
  return splitIntoPolygons(points).length > 1;
}

function approxEqual(a: number | null, b: number | null): boolean {
  if (a === null || b === null) return false;
  return Math.abs(a - b) < 1e-5;
}
