import type { GeoPoint, Network, Carrier } from './common.js';

export interface AsnInfoResponse {
  asn: string;
  asnNumeric: number;
  organisation: string;
  name: string;
  registry: string;
  registeredCountry: string;
  rank: number;
  rankText: string;
  totalIpv4Addresses: number;
  totalIpv4Prefixes: number;
  totalIpv6Prefixes: number;
}

export interface AsnPeer {
  asn: string;
  asnNumeric: number;
  organisation: string;
  registeredCountry: string;
  rank: number;
  rankText: string;
}

export interface AsnInfoFullResponse extends AsnInfoResponse {
  totalReceivingFrom: number;
  totalTransitTo: number;
  receivingFrom: AsnPeer[];
  transitTo: AsnPeer[];
  confidenceArea: GeoPoint[];
}

export interface NetworkByIpResponse {
  ip: string;
  registry: string;
  registryStatus: string;
  registeredCountry: string;
  registeredCountryName: string;
  organisation: string;
  isReachableGlobally: boolean;
  isBogon: boolean;
  bgpPrefix: string;
  bgpPrefixNetworkAddress: string;
  bgpPrefixLastAddress: string;
  totalAddresses: number;
  carriers: Carrier[];
}

export interface BgpPrefix {
  bgpPrefix: string;
  bgpPrefixNetworkAddress: string;
  bgpPrefixLastAddress: string;
  totalAddresses: number;
  allocationDate: string;
  isBogon: boolean;
}

export interface PrefixesListResponse {
  asn: string;
  total: number;
  prefixes: BgpPrefix[];
}

export interface NetworkByCidrResponse {
  cidr: string;
  parent: string;
  network: Network;
}

export interface AsnRankEntry {
  asn: string;
  asnNumeric: number;
  organisation: string;
  registeredCountry: string;
  rank: number;
  rankText: string;
  totalIpv4Addresses: number;
}

export interface AsnRankListResponse {
  total: number;
  asns: AsnRankEntry[];
}

export interface TorExitNode {
  ip: string;
  countryCode: string;
  countryName: string;
  asn: string;
  organisation: string;
}

export interface TorExitNodesResponse {
  total: number;
  nodes: TorExitNode[];
}
