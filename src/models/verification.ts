import type { CountryInfo } from './common.js';

export interface PhoneValidationResponse {
  isValid: boolean;
  e164Format: string;
  internationalFormat: string;
  nationalFormat: string;
  lineType: string;
  location: string;
  country: CountryInfo;
}

export interface EmailVerificationResponse {
  inputData: string;
  isValid: boolean;
  isSyntaxValid: boolean;
  isMailServerDefined: boolean;
  isKnownSpammerDomain: boolean;
  isDisposable: boolean;
  isValidForReceiving: boolean;
}
