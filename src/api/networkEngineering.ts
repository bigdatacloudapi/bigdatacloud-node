import type { HttpClient } from '../httpClient.js';
import type {
  AsnInfoFullResponse, PrefixesListResponse, NetworkByCidrResponse,
  AsnRankListResponse, TorExitNodesResponse,
} from '../models/network.js';

/** Network Engineering package — 7 endpoints. */
export class NetworkEngineeringApi {
  constructor(private readonly http: HttpClient) {}

  /** Returns extended ASN info including peers, transit, prefix counts, and service area. */
  getAsnInfoFull(asn: string, localityLanguage = 'en'): Promise<AsnInfoFullResponse> {
    return this.http.get('asn-info-full', { asn, localityLanguage });
  }

  /** Returns paginated upstream providers (ASNs this ASN receives traffic from). */
  getReceivingFrom(asn: string, batchSize = 25, offset = 0, localityLanguage = 'en'): Promise<AsnInfoFullResponse> {
    return this.http.get('asn-info-receiving-from', { asn, batchSize, offset, localityLanguage });
  }

  /** Returns paginated downstream peers (ASNs this ASN provides transit to). */
  getTransitTo(asn: string, batchSize = 25, offset = 0, localityLanguage = 'en'): Promise<AsnInfoFullResponse> {
    return this.http.get('asn-info-transit-to', { asn, batchSize, offset, localityLanguage });
  }

  /** Returns paginated active BGP prefixes for an ASN. Set `ipv4 = false` for IPv6. */
  getBgpPrefixes(asn: string, ipv4 = true, batchSize = 25, offset = 0): Promise<PrefixesListResponse> {
    return this.http.get('prefixes-list', { asn, isv4: ipv4 ? 'true' : 'false', batchSize, offset });
  }

  /** Returns all networks announced on BGP within a CIDR range. */
  getNetworksByCidr(cidr: string, localityLanguage = 'en'): Promise<NetworkByCidrResponse> {
    return this.http.get('network-by-cidr', { cidr, localityLanguage });
  }

  /** Returns a paginated ranked list of all ASNs by IPv4 address space. */
  getAsnRankList(batchSize = 15, offset = 0): Promise<AsnRankListResponse> {
    return this.http.get('asn-rank-list', { batchSize, offset });
  }

  /** Returns a paginated list of active Tor exit nodes. */
  getTorExitNodes(batchSize = 25, offset = 0): Promise<TorExitNodesResponse> {
    return this.http.get('tor-exit-nodes-list', { batchSize, offset });
  }
}
