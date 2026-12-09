// BigDataCloud — Reverse geocoding sample
// Run: BIGDATACLOUD_API_KEY=your-key node samples/reverseGeocoding.mjs
import { BigDataCloudClient, EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE } from '../dist/index.mjs';

const client = BigDataCloudClient.fromEnvironment();

const place = await client.reverseGeocoding.reverseGeocode(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE, 'en');
console.log('place', place.city, place.principalSubdivision, place.countryName, place.postcode);

const withZone = await client.reverseGeocoding.reverseGeocodeWithTimezone(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE);
console.log('with zone', withZone.city, withZone.timeZone?.ianaTimeId, withZone.timeZone?.utcOffset);

const zone = await client.reverseGeocoding.getTimezoneByLocation(EXAMPLE_LATITUDE, EXAMPLE_LONGITUDE);
console.log('zone', zone.ianaTimeId, zone.displayName, zone.localTime);
