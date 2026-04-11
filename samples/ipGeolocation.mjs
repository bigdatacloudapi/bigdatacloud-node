// BigDataCloud — IP Geolocation Sample
// Run: BIGDATACLOUD_API_KEY=your-key node samples/ipGeolocation.mjs
import { BigDataCloudClient, splitIntoPolygons } from '../dist/index.mjs';

const client = BigDataCloudClient.fromEnvironment();

// 1. IP Geolocation
console.log('=== IP Geolocation ===');
const geo = await client.ipGeolocation.get('1.1.1.1');
console.log(`IP:           ${geo.ip}`);
console.log(`City:         ${geo.location.city}`);
console.log(`Subdivision:  ${geo.location.principalSubdivision}`);
console.log(`Country:      ${geo.country.name} (${geo.country.isoAlpha2})`);
console.log(`Organisation: ${geo.network.organisation}`);
console.log(`BGP Prefix:   ${geo.network.bgpPrefix}`);

// 2. With Confidence Area
console.log('\n=== IP Geolocation with Confidence Area ===');
const geoArea = await client.ipGeolocation.getWithConfidenceArea('1.1.1.1');
console.log(`City:         ${geoArea.location.city}, ${geoArea.country.name}`);
console.log(`Confidence:   ${geoArea.confidence}`);
const polygons = splitIntoPolygons(geoArea.confidenceArea);
console.log(`Total points: ${geoArea.confidenceArea.length}`);
console.log(`Polygons:     ${polygons.length}`);
polygons.forEach((ring, i) => console.log(`  Ring ${i + 1}: ${ring.length} points`));

// 3. Full with Hazard Report
console.log('\n=== Full Geolocation + Hazard Report ===');
const full = await client.ipGeolocation.getFull('185.220.101.1');
console.log(`IP:            ${full.ip}`);
console.log(`City:          ${full.location.city}, ${full.country.name}`);
console.log(`Threat:        ${full.securityThreat}`);
console.log(`Is Tor:        ${full.hazardReport.isKnownAsTorServer}`);
console.log(`Hosting Score: ${full.hazardReport.hostingLikelihood}/10`);

// 4. Country by IP
console.log('\n=== Country by IP ===');
const country = await client.ipGeolocation.getCountryByIp('8.8.8.8');
console.log(`Country:  ${country.name} (${country.isoAlpha2})`);
console.log(`Currency: ${country.currency.code} — ${country.currency.name}`);
console.log(`Calling:  +${country.callingCode}`);

// 5. Country Info
console.log('\n=== Country Info (AU) ===');
const info = await client.ipGeolocation.getCountryInfo('AU');
console.log(`Name:      ${info.name} (${info.isoAlpha2})`);
console.log(`Full name: ${info.isoNameFull}`);
console.log(`Region:    ${info.unRegion}`);
console.log(`WB Income: ${info.wbIncomeLevel.value}`);
console.log(`Flag:      ${info.countryFlagEmoji}`);

// 6. All Countries
console.log('\n=== All Countries (first 3) ===');
const countries = await client.ipGeolocation.getAllCountries();
console.log(`Total: ${countries.length}`);
countries.slice(0, 3).forEach(c => console.log(`  ${c.isoAlpha2} — ${c.name} (${c.currency.code})`));

// 7. Hazard Report
console.log('\n=== Hazard Report ===');
const hazard = await client.ipGeolocation.getHazardReport('185.220.101.1');
console.log(`Is Tor:        ${hazard.isKnownAsTorServer}`);
console.log(`Is VPN:        ${hazard.isKnownAsVpn}`);
console.log(`Hosting Score: ${hazard.hostingLikelihood}/10`);
console.log(`Spamhaus DROP: ${hazard.isSpamhausDrop}`);

// 8. User Risk
console.log('\n=== User Risk ===');
const risk = await client.ipGeolocation.getUserRisk('1.1.1.1');
console.log(`Risk:        ${risk.risk}`);
console.log(`Description: ${risk.description}`);

// 9. ASN Info (short)
console.log('\n=== ASN Info (short) ===');
const asn = await client.ipGeolocation.getAsnInfo('AS13335');
console.log(`ASN:          ${asn.asn} (${asn.asnNumeric})`);
console.log(`Organisation: ${asn.organisation}`);
console.log(`Registry:     ${asn.registry}`);
console.log(`IPv4 Addrs:   ${asn.totalIpv4Addresses.toLocaleString()}`);
console.log(`Rank:         ${asn.rankText}`);

// 10. Network by IP
console.log('\n=== Network by IP ===');
const net = await client.ipGeolocation.getNetworkByIp('8.8.8.8');
console.log(`BGP Prefix:   ${net.bgpPrefix}`);
console.log(`Organisation: ${net.organisation}`);
console.log(`Registry:     ${net.registry}`);
console.log(`Country:      ${net.registeredCountryName}`);
console.log(`Carriers:     ${net.carriers.length}`);

// 11. Timezone by IANA ID
console.log('\n=== Timezone by IANA ID ===');
const tz = await client.ipGeolocation.getTimezoneByIanaId('Australia/Adelaide');
console.log(`IANA ID:    ${tz.ianaTimeId}`);
console.log(`Display:    ${tz.displayName}`);
console.log(`UTC Offset: ${tz.utcOffset}`);
console.log(`Local Time: ${tz.localTime}`);

// 12. Timezone by IP
console.log('\n=== Timezone by IP ===');
const tzIp = await client.ipGeolocation.getTimezoneByIp('203.10.76.1');
console.log(`IANA ID:    ${tzIp.ianaTimeId}`);
console.log(`Offset:     ${tzIp.utcOffset}`);
console.log(`Local Time: ${tzIp.localTime}`);

// 13. User Agent
console.log('\n=== User Agent ===');
const ua = await client.ipGeolocation.parseUserAgent(
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1'
);
console.log(`Device:  ${ua.device}`);
console.log(`OS:      ${ua.os}`);
console.log(`Browser: ${ua.userAgent}`);
console.log(`Mobile:  ${ua.isMobile}`);
console.log(`Spider:  ${ua.isSpider}`);
