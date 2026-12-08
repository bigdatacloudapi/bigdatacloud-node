import { expectModel } from '../decode.js';
import { configurationError } from '../error.js';
import type { HttpClient } from '../httpClient.js';
import {
  decodeAddressSpaceStatsIpv4Response,
  decodeAsnInfoFullResponse,
  decodeAsnRankListResponse,
  decodeNetworksByCidrResponse,
  decodePrefixesListResponse,
  decodeReceivingFromResponse,
  decodeTorExitNodesResponse,
  decodeTransitToResponse,
  type AddressSpaceStatsIpv4Response,
  type AsnInfoFullResponse,
  type AsnRankListResponse,
  type NetworksByCidrResponse,
  type PrefixesListResponse,
  type ReceivingFromResponse,
  type TorExitNodesResponse,
  type TransitToResponse,
} from '../models/generated.js';
import {
  deprecatedPositional,
  integerParam,
  languageParam,
  optionalBoolean,
  optionalString,
  requiredString,
  type LanguageOption,
} from '../options.js';

const PEERS_CAP_MAX = 50;
const RECEIVING_BATCH_MAX = 50;
const TRANSIT_BATCH_MAX = 50;
const RANK_BATCH_MAX = 1000;
const PREFIX_BATCH_MAX = 1000;
const TOR_BATCH_MAX = 1000;
const SUBNETS_BATCH_MAX = 20;

export interface AsnFullOptions extends LanguageOption {
  /** Cap on receivingFrom and transitTo entries. Maximum 50. */
  peersCap?: number;
}

export interface PagedLanguageOptions extends LanguageOption {
  batchSize?: number;
  offset?: number;
}

export interface SortedPageOptions extends PagedLanguageOptions {
  sort?: string;
  order?: string;
}

export interface BgpPrefixOptions extends SortedPageOptions {
  asn?: string;
  /** When omitted, the server defaults to IPv4. */
  isv4?: boolean;
  /**
   * @deprecated Use `isv4`.
   * Accepted so existing `{ ipv4: false }` call sites keep working.
   */
  ipv4?: boolean;
  bogonsOnly?: boolean;
}

export interface NetworksByCidrOptions extends LanguageOption {
  depthLimit?: number;
  subnetsBatchSize?: number;
  subnetsOffset?: number;
}

/** Network Engineering package. Eight endpoints. */
export class NetworkEngineeringApi {
  readonly #http: HttpClient;

  constructor(http: HttpClient) {
    this.#http = http;
  }

  /** Extended ASN record, including peers and the service area. */
  async getAsnInfoFull(asn: string, localityLanguageOrOptions?: string | AsnFullOptions): Promise<AsnInfoFullResponse> {
    const options = typeof localityLanguageOrOptions === 'object' ? localityLanguageOrOptions : undefined;
    const language = typeof localityLanguageOrOptions === 'string'
      ? localityLanguageOrOptions
      : options?.localityLanguage;
    return expectModel(
      decodeAsnInfoFullResponse(await this.#http.get('asn-info-full', {
        asn: requiredString('asn', asn),
        localityLanguage: languageParam(language),
        peersCap: integerParam('peersCap', options?.peersCap, { min: 1, max: PEERS_CAP_MAX }),
      })),
      '/data/asn-info-full',
    );
  }

  /**
   * Upstream providers. `batchSize` and `offset` are required by the API.
   * When you omit them they are sent as 10 and 0.
   */
  getReceivingFrom(asn: string, options?: PagedLanguageOptions): Promise<ReceivingFromResponse>;
  /** @deprecated Pass an options object instead of positional batchSize and offset. */
  getReceivingFrom(asn: string, batchSize: number, offset?: number, localityLanguage?: string): Promise<ReceivingFromResponse>;
  async getReceivingFrom(
    asn: string,
    batchSizeOrOptions?: number | PagedLanguageOptions,
    offset?: number,
    localityLanguage?: string,
  ): Promise<ReceivingFromResponse> {
    const page = resolveRequiredPage('networkEngineering.getReceivingFrom', batchSizeOrOptions, offset, localityLanguage);
    return expectModel(
      decodeReceivingFromResponse(await this.#http.get('asn-info-receiving-from', {
        asn: requiredString('asn', asn),
        batchSize: integerParam('batchSize', page.batchSize, { min: 1, max: RECEIVING_BATCH_MAX }),
        offset: integerParam('offset', page.offset, { min: 0 }),
        localityLanguage: languageParam(page.localityLanguage),
      })),
      '/data/asn-info-receiving-from',
    );
  }

  /**
   * Downstream networks. `batchSize` and `offset` are required by the API.
   * When you omit them they are sent as 10 and 0.
   */
  getTransitTo(asn: string, options?: PagedLanguageOptions): Promise<TransitToResponse>;
  /** @deprecated Pass an options object instead of positional batchSize and offset. */
  getTransitTo(asn: string, batchSize: number, offset?: number, localityLanguage?: string): Promise<TransitToResponse>;
  async getTransitTo(
    asn: string,
    batchSizeOrOptions?: number | PagedLanguageOptions,
    offset?: number,
    localityLanguage?: string,
  ): Promise<TransitToResponse> {
    const page = resolveRequiredPage('networkEngineering.getTransitTo', batchSizeOrOptions, offset, localityLanguage);
    return expectModel(
      decodeTransitToResponse(await this.#http.get('asn-info-transit-to', {
        asn: requiredString('asn', asn),
        batchSize: integerParam('batchSize', page.batchSize, { min: 1, max: TRANSIT_BATCH_MAX }),
        offset: integerParam('offset', page.offset, { min: 0 }),
        localityLanguage: languageParam(page.localityLanguage),
      })),
      '/data/asn-info-transit-to',
    );
  }

  /** Ranked ASN list. Paging parameters are omitted unless you set them. */
  getAsnRankList(options?: SortedPageOptions): Promise<AsnRankListResponse>;
  /** @deprecated Pass an options object instead of positional batchSize and offset. */
  getAsnRankList(batchSize: number, offset?: number): Promise<AsnRankListResponse>;
  async getAsnRankList(batchSizeOrOptions?: number | SortedPageOptions, offset?: number): Promise<AsnRankListResponse> {
    const page = resolveOptionalPage('networkEngineering.getAsnRankList', batchSizeOrOptions, offset);
    return expectModel(
      decodeAsnRankListResponse(await this.#http.get('asn-rank-list', {
        batchSize: integerParam('batchSize', page.batchSize, { min: 1, max: RANK_BATCH_MAX }),
        offset: integerParam('offset', page.offset, { min: 0 }),
        sort: optionalString('sort', page.sort),
        order: optionalString('order', page.order),
        localityLanguage: languageParam(page.localityLanguage),
      })),
      '/data/asn-rank-list',
    );
  }

  /**
   * Active BGP prefixes. `asn` is optional.
   * Pass `{ asn, isv4, bogonsOnly, batchSize, offset, sort, order, localityLanguage }`.
   */
  getBgpPrefixes(options?: BgpPrefixOptions): Promise<PrefixesListResponse>;
  getBgpPrefixes(asn: string, options?: BgpPrefixOptions): Promise<PrefixesListResponse>;
  /** @deprecated Pass an options object. The boolean argument is `isv4`. */
  getBgpPrefixes(asn: string, ipv4: boolean, batchSize?: number, offset?: number): Promise<PrefixesListResponse>;
  async getBgpPrefixes(
    asnOrOptions?: string | BgpPrefixOptions,
    ipv4OrOptions?: boolean | BgpPrefixOptions,
    batchSize?: number,
    offset?: number,
  ): Promise<PrefixesListResponse> {
    const options = resolveBgpOptions(asnOrOptions, ipv4OrOptions, batchSize, offset);
    let isv4 = options.isv4;
    if (isv4 === undefined && options.ipv4 !== undefined) {
      deprecatedPositional('networkEngineering.getBgpPrefixes ipv4');
      isv4 = options.ipv4;
    }
    return expectModel(
      decodePrefixesListResponse(await this.#http.get('prefixes-list', {
        bogonsOnly: optionalBoolean('bogonsOnly', options.bogonsOnly),
        batchSize: integerParam('batchSize', options.batchSize, { min: 1, max: PREFIX_BATCH_MAX }),
        offset: integerParam('offset', options.offset, { min: 0 }),
        sort: optionalString('sort', options.sort),
        order: optionalString('order', options.order),
        asn: optionalString('asn', options.asn),
        localityLanguage: languageParam(options.localityLanguage),
        isv4: optionalBoolean('isv4', isv4),
      })),
      '/data/prefixes-list',
    );
  }

  /** IPv4 address-space statistics. No parameters. */
  async getAddressSpaceStatsIpv4(): Promise<AddressSpaceStatsIpv4Response> {
    return expectModel(
      decodeAddressSpaceStatsIpv4Response(await this.#http.get('address-space-stats-ipv4')),
      '/data/address-space-stats-ipv4',
    );
  }

  /** Networks announced inside a CIDR. A string second argument is `localityLanguage`. */
  async getNetworksByCidr(cidr: string, localityLanguageOrOptions?: string | NetworksByCidrOptions): Promise<NetworksByCidrResponse> {
    const options = typeof localityLanguageOrOptions === 'object' ? localityLanguageOrOptions : undefined;
    const language = typeof localityLanguageOrOptions === 'string'
      ? localityLanguageOrOptions
      : options?.localityLanguage;
    return expectModel(
      decodeNetworksByCidrResponse(await this.#http.get('network-by-cidr', {
        cidr: requiredString('cidr', cidr),
        depthLimit: integerParam('depthLimit', options?.depthLimit, { min: 1 }),
        localityLanguage: languageParam(language),
        subnetsBatchSize: integerParam('subnetsBatchSize', options?.subnetsBatchSize, { min: 1, max: SUBNETS_BATCH_MAX }),
        subnetsOffset: integerParam('subnetsOffset', options?.subnetsOffset, { min: 0 }),
      })),
      '/data/network-by-cidr',
    );
  }

  /** Geolocated Tor exit nodes. Paging parameters are omitted unless you set them. */
  getTorExitNodes(options?: SortedPageOptions): Promise<TorExitNodesResponse>;
  /** @deprecated Pass an options object instead of positional batchSize and offset. */
  getTorExitNodes(batchSize: number, offset?: number): Promise<TorExitNodesResponse>;
  async getTorExitNodes(batchSizeOrOptions?: number | SortedPageOptions, offset?: number): Promise<TorExitNodesResponse> {
    const page = resolveOptionalPage('networkEngineering.getTorExitNodes', batchSizeOrOptions, offset);
    return expectModel(
      decodeTorExitNodesResponse(await this.#http.get('tor-exit-nodes-list', {
        batchSize: integerParam('batchSize', page.batchSize, { min: 1, max: TOR_BATCH_MAX }),
        offset: integerParam('offset', page.offset, { min: 0 }),
        sort: optionalString('sort', page.sort),
        order: optionalString('order', page.order),
        localityLanguage: languageParam(page.localityLanguage),
      })),
      '/data/tor-exit-nodes-list',
    );
  }
}

interface ResolvedPage {
  batchSize?: number;
  offset?: number;
  sort?: string;
  order?: string;
  localityLanguage?: string;
}

function resolveRequiredPage(
  method: string,
  batchSizeOrOptions: number | PagedLanguageOptions | undefined,
  offset: number | undefined,
  localityLanguage: string | undefined,
): { batchSize: number; offset: number; localityLanguage?: string } {
  if (typeof batchSizeOrOptions === 'number' || offset !== undefined || localityLanguage !== undefined) {
    deprecatedPositional(method);
    return {
      batchSize: typeof batchSizeOrOptions === 'number' ? batchSizeOrOptions : 10,
      offset: offset ?? 0,
      localityLanguage,
    };
  }
  if (batchSizeOrOptions) {
    return {
      batchSize: batchSizeOrOptions.batchSize ?? 10,
      offset: batchSizeOrOptions.offset ?? 0,
      localityLanguage: batchSizeOrOptions.localityLanguage,
    };
  }
  return { batchSize: 10, offset: 0 };
}

function resolveOptionalPage(
  method: string,
  batchSizeOrOptions: number | SortedPageOptions | undefined,
  offset: number | undefined,
): ResolvedPage {
  if (typeof batchSizeOrOptions === 'number' || offset !== undefined) {
    deprecatedPositional(method);
    return {
      batchSize: typeof batchSizeOrOptions === 'number' ? batchSizeOrOptions : undefined,
      offset,
    };
  }
  return batchSizeOrOptions ?? {};
}

function resolveBgpOptions(
  asnOrOptions: string | BgpPrefixOptions | undefined,
  ipv4OrOptions: boolean | BgpPrefixOptions | undefined,
  batchSize: number | undefined,
  offset: number | undefined,
): BgpPrefixOptions {
  if (typeof asnOrOptions === 'string') {
    if (typeof ipv4OrOptions === 'boolean' || batchSize !== undefined || offset !== undefined) {
      deprecatedPositional('networkEngineering.getBgpPrefixes');
      return {
        asn: asnOrOptions,
        isv4: typeof ipv4OrOptions === 'boolean' ? ipv4OrOptions : undefined,
        batchSize,
        offset,
      };
    }
    if (ipv4OrOptions && typeof ipv4OrOptions === 'object') {
      if (ipv4OrOptions.asn !== undefined && ipv4OrOptions.asn !== asnOrOptions) {
        throw configurationError('asn was given twice with different values.');
      }
      return { ...ipv4OrOptions, asn: asnOrOptions };
    }
    return { asn: asnOrOptions };
  }
  return asnOrOptions ?? {};
}
