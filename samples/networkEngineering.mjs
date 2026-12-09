// BigDataCloud — Network Engineering sample
// Run: BIGDATACLOUD_API_KEY=your-key node samples/networkEngineering.mjs
import { BigDataCloudClient, EXAMPLE_ASN, EXAMPLE_CIDR } from '../dist/index.mjs';

const client = BigDataCloudClient.fromEnvironment();

const full = await client.networkEngineering.getAsnInfoFull(EXAMPLE_ASN, { peersCap: 5 });
console.log('asn full', full.asn, full.organisation, full.totalReceivingFrom, full.totalTransitTo);

const receiving = await client.networkEngineering.getReceivingFrom(EXAMPLE_ASN, { batchSize: 5, offset: 0 });
console.log('receiving', receiving.totalReceivingFrom, receiving.receivingFrom?.length);

const transit = await client.networkEngineering.getTransitTo(EXAMPLE_ASN, { batchSize: 5, offset: 0 });
console.log('transit', transit.totalTransitTo, transit.transitTo?.length);

const ranks = await client.networkEngineering.getAsnRankList({ batchSize: 5, sort: 'rank', order: 'asc' });
console.log('ranks', ranks.total, ranks.asns?.[0]?.asn, ranks.asns?.[0]?.organisation);

const prefixes = await client.networkEngineering.getBgpPrefixes({
  asn: EXAMPLE_ASN,
  isv4: true,
  batchSize: 5,
});
console.log('prefixes', prefixes.total, prefixes.prefixes?.[0]?.bgpPrefix);

const stats = await client.networkEngineering.getAddressSpaceStatsIpv4();
console.log('address space', stats.totalAddresses, stats.totalAnnounced, stats.updated);

const networks = await client.networkEngineering.getNetworksByCidr(EXAMPLE_CIDR, { depthLimit: 1 });
console.log('cidr', networks.cidr, networks.network?.organisation, networks.networks?.length);

const tor = await client.networkEngineering.getTorExitNodes({ batchSize: 5, sort: 'ip', order: 'asc' });
console.log('tor', tor.total, tor.nodes?.[0]?.ip, tor.nodes?.[0]?.countryCode);
