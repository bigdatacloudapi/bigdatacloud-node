import type { HttpClient } from '../httpClient.js';
import type { PhoneValidationResponse, EmailVerificationResponse } from '../models/verification.js';

/** Phone & Email Verification package — 3 endpoints. */
export class VerificationApi {
  constructor(private readonly http: HttpClient) {}

  /**
   * Validates a phone number. `countryCode` (e.g. 'AU') is required.
   * If you know the caller's IP but not their country, use `validatePhoneByIp` instead.
   */
  validatePhone(phoneNumber: string, countryCode: string): Promise<PhoneValidationResponse> {
    if (!phoneNumber.trim()) throw new Error('phoneNumber must not be empty.');
    if (!countryCode.trim()) throw new Error(
      'countryCode is required for validatePhone (e.g. "AU"). ' +
      "If you know the caller's IP, use validatePhoneByIp instead."
    );
    return this.http.get('phone-number-validate', { number: phoneNumber, countryCode });
  }

  /**
   * Validates a phone number using the caller's IP for country detection.
   * `ip` must be the end user's IP address — never the server's.
   */
  validatePhoneByIp(phoneNumber: string, ip: string): Promise<PhoneValidationResponse> {
    if (!phoneNumber.trim()) throw new Error('phoneNumber must not be empty.');
    if (!ip.trim()) throw new Error(
      "ip is required for validatePhoneByIp — pass the end user's IP. " +
      'If you know the country, use validatePhone instead.'
    );
    return this.http.get('phone-number-validate-by-ip', { number: phoneNumber, ip });
  }

  /** Verifies an email address — checks syntax, mail server, and disposable status. */
  verifyEmail(emailAddress: string): Promise<EmailVerificationResponse> {
    if (!emailAddress.trim()) throw new Error('emailAddress must not be empty.');
    return this.http.get('email-verify', { emailAddress });
  }
}
