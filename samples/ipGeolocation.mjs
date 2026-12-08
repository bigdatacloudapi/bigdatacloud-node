// BigDataCloud — IP Geolocation sample
// Run: BIGDATACLOUD_API_KEY=your-key node samples/ipGeolocation.mjs
import {
  BigDataCloudClient,
  EXAMPLE_ASN,
  EXAMPLE_IP,
  EXAMPLE_TIME_ZONE,
  splitIntoPolygons,
} from '../dist/index.mjs';

const client = BigDataCloudClient.fromEnvironment();

const geo = await client.ipGeolocation.get(EXAMPLE_IP);
console.log('geolocation', geo.ip, geo.location?.city, geo.country?.name, geo.network?.organisation);

const area = await client.ipGeolocation.getWithConfidenceArea(EXAMPLE_IP);
const polygons = splitIntoPolygons(area.confidenceArea);
console.log('confidence', area.confidence, 'rings', polygons.length);

const full = await client.ipGeolocation.getFull(EXAMPLE_IP);
console.log('full', full.securityThreat, full.hazardReport?.isAnycast, full.deploymentExtentKm);

const countryByIp = await client.ipGeolocation.getCountryByIp(EXAMPLE_IP);
console.log('country by ip', countryByIp.country?.isoAlpha2, countryByIp.country?.name);

const info = await client.ipGeolocation.getCountryInfo('AU');
console.log('country info', info.isoNameFull, info.callingCode, info.countryFlagEmoji);

const hazard = await client.ipGeolocation.getHazardReport(EXAMPLE_IP);
console.log('hazard', hazard.isKnownAsVpn, hazard.isAnycast, hazard.hostingLikelihood);

const risk = await client.ipGeolocation.getUserRisk(EXAMPLE_IP);
console.log('risk', risk.risk, risk.description);

const asn = await client.ipGeolocation.getAsnInfo(EXAMPLE_ASN);
console.log('asn', asn.asn, asn.organisation, asn.rankText);

const network = await client.ipGeolocation.getNetworkByIp(EXAMPLE_IP);
console.log('network', network.bgpPrefix, network.organisation, network.carriers?.length);

const zone = await client.ipGeolocation.getTimezoneByIanaId(EXAMPLE_TIME_ZONE);
console.log('zone', zone.ianaTimeId, zone.utcOffset, zone.localTime);

const zoneByIp = await client.ipGeolocation.getTimezoneByIp(EXAMPLE_IP);
console.log('zone by ip', zoneByIp.ianaTimeId, zoneByIp.utcOffset);

const agent = await client.ipGeolocation.parseUserAgent(
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15',
);
console.log('user agent', agent.device, agent.os, agent.family, agent.isMobile);
