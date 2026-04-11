// BigDataCloud — Reverse Geocoding Sample
import { BigDataCloudClient } from '../dist/index.mjs';
const client = BigDataCloudClient.fromEnvironment();

console.log('=== Reverse Geocode ===');
const r = await client.reverseGeocoding.reverseGeocode(-33.8688, 151.2093);
console.log(`City:        ${r.city}`);
console.log(`Subdivision: ${r.principalSubdivision} (${r.principalSubdivisionCode})`);
console.log(`Country:     ${r.countryName} (${r.countryCode})`);
console.log(`Postcode:    ${r.postcode}`);
console.log(`Plus Code:   ${r.plusCode}`);
console.log('Administrative hierarchy:');
r.localityInfo.administrative.forEach(a => console.log(`  Level ${a.adminLevel}: ${a.name} (${a.isoCode})`));

console.log('\n=== Reverse Geocode with Timezone ===');
const rt = await client.reverseGeocoding.reverseGeocodeWithTimezone(35.6762, 139.6503);
console.log(`City:       ${rt.city}`);
console.log(`Country:    ${rt.countryName}`);
console.log(`Timezone:   ${rt.timeZone.ianaTimeId}`);
console.log(`UTC Offset: ${rt.timeZone.utcOffset}`);
console.log(`DST:        ${rt.timeZone.isDaylightSavingTime}`);
console.log(`Local Time: ${rt.timeZone.localTime}`);

console.log('\n=== Reverse Geocode in Japanese ===');
const ja = await client.reverseGeocoding.reverseGeocode(35.6762, 139.6503, 'ja');
console.log(`City:        ${ja.city}`);
console.log(`Subdivision: ${ja.principalSubdivision}`);
console.log(`Country:     ${ja.countryName}`);

console.log('\n=== Timezone by Location ===');
const tz = await client.reverseGeocoding.getTimezoneByLocation(-33.8688, 151.2093);
console.log(`IANA ID:    ${tz.ianaTimeId}`);
console.log(`Display:    ${tz.displayName}`);
console.log(`UTC Offset: ${tz.utcOffset}`);
console.log(`Local Time: ${tz.localTime}`);
