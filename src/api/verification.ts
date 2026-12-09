import { expectModel } from '../decode.js';
import type { HttpClient } from '../httpClient.js';
import {
  decodeEmailVerificationResponse,
  decodePhoneValidationResponse,
  type EmailVerificationResponse,
  type PhoneValidationResponse,
} from '../models/generated.js';
import { languageParam, optionalIp, requiredString, type LanguageOption } from '../options.js';

export interface PhoneByIpOptions extends LanguageOption {
  ip?: string;
}

/** Phone and email verification. Three endpoints. */
export class VerificationApi {
  readonly #http: HttpClient;

  constructor(http: HttpClient) {
    this.#http = http;
  }

  /**
   * Validate a phone number. `countryCode` is required (for example `au`).
   * A string third argument is `localityLanguage`.
   */
  async validatePhone(
    number: string,
    countryCode: string,
    localityLanguageOrOptions?: string | LanguageOption,
  ): Promise<PhoneValidationResponse> {
    return expectModel(
      decodePhoneValidationResponse(await this.#http.get('phone-number-validate', {
        number: requiredString('number', number),
        countryCode: requiredString('countryCode', countryCode),
        localityLanguage: languageParam(localityLanguageOrOptions),
      })),
      '/data/phone-number-validate',
    );
  }

  /**
   * Validate a phone number, using an IP address for the country when you pass one.
   * Omit `ip` to use the caller's address. A string second argument is the IP.
   */
  async validatePhoneByIp(number: string, ipOrOptions?: string | PhoneByIpOptions): Promise<PhoneValidationResponse> {
    const ip = typeof ipOrOptions === 'string' ? ipOrOptions : ipOrOptions?.ip;
    const language = typeof ipOrOptions === 'object' ? ipOrOptions?.localityLanguage : undefined;
    return expectModel(
      decodePhoneValidationResponse(await this.#http.get('phone-number-validate-by-ip', {
        number: requiredString('number', number),
        ip: optionalIp(ip),
        localityLanguage: languageParam(language),
      })),
      '/data/phone-number-validate-by-ip',
    );
  }

  /** Check syntax, mail-server and disposable status for an email address. */
  async verifyEmail(emailAddress: string): Promise<EmailVerificationResponse> {
    return expectModel(
      decodeEmailVerificationResponse(await this.#http.get('email-verify', {
        emailAddress: requiredString('emailAddress', emailAddress),
      })),
      '/data/email-verify',
    );
  }
}
