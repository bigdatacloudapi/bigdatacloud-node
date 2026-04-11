// BigDataCloud — Network Engineering Sample
import { BigDataCloudClient } from '../dist/index.mjs';
const client = BigDataCloudClient.fromEnvironment();

console.log('=== ASN Info Extended (AS13335) ===');
const asn = await client.networkEngineering.getAsnInfoFull('AS13335');
console.log(`ASN:              ${asn.asn}`);
console.log(`Organisation:     ${asn.organisation}`);
console.log(`Total Receiving:  ${asn.totalReceivingFrom}`);
console.log(`Total Transit To: ${asn.totalTransitTo}`);
console.log(`IPv4 Addresses:   ${asn.totalIpv4Addresses.toLocaleString()}`);
console.log(`Rank:             ${asn.rankText}`);
console.log('Upstream providers (top 3):');
asn.receivingFrom.slice(0, 3).forEach(p => console.log(`  ${p.asn} — ${p.organisation} (${p.registeredCountry})`));

console.log('\n=== ASN Receiving From (page 1) ===');
const rf = await client.networkEngineering.getReceivingFrom('AS13335', 5);
console.log(`Total: ${rf.totalReceivingFrom}`);
rf.receivingFrom.forEach(p => console.log(`  ${p.asn} — ${p.organisation}`));

console.log('\n=== ASN Transit To (page 1) ===');
const tt = await client.networkEngineering.getTransitTo('AS13335', 5);
console.log(`Total: ${tt.totalTransitTo}`);
tt.transitTo.forEach(p => console.log(`  ${p.asn} — ${p.organisation}`));

console.log('\n=== BGP Prefixes (AS13335, first 5) ===');
const prefixes = await client.networkEngineering.getBgpPrefixes('AS13335', true, 5);
console.log(`Total: ${prefixes.total}`);
prefixes.prefixes.forEach(p => console.log(`  ${p.bgpPrefix}  ${p.bgpPrefixNetworkAddress} — ${p.bgpPrefixLastAddress}`));

console.log('\n=== Networks by CIDR ===');
const net = await client.networkEngineering.getNetworksByCidr('1.1.1.0/24');
console.log(`CIDR:         ${net.cidr}`);
console.log(`Parent:       ${net.parent}`);
console.log(`Organisation: ${net.network.organisation}`);
console.log(`Registry:     ${net.network.registry}`);
console.log(`Country:      ${net.network.registeredCountryName}`);

console.log('\n=== Top 5 ASNs by IPv4 Space ===');
const ranks = await client.networkEngineering.getAsnRankList(5);
console.log(`Total ASNs: ${ranks.total.toLocaleString()}`);
ranks.asns.forEach(a => console.log(`  #${a.rank} ${a.asn} — ${a.organisation} (${a.registeredCountry}) — ${a.totalIpv4Addresses.toLocaleString()} IPs`));

console.log('\n=== Tor Exit Nodes (first 5) ===');
const tor = await client.networkEngineering.getTorExitNodes(5);
console.log(`Total active nodes: ${tor.total}`);
tor.nodes.forEach(n => console.log(`  ${n.ip} — ${n.countryName} (${n.countryCode})`));
