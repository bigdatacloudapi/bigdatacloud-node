// BigDataCloud — Verification sample
// Run: BIGDATACLOUD_API_KEY=your-key node samples/verification.mjs
import {
  BigDataCloudClient,
  EXAMPLE_COUNTRY_CODE,
  EXAMPLE_EMAIL,
  EXAMPLE_IP,
  EXAMPLE_PHONE,
} from '../dist/index.mjs';

const client = BigDataCloudClient.fromEnvironment();

const phone = await client.verification.validatePhone(EXAMPLE_PHONE, EXAMPLE_COUNTRY_CODE);
console.log('phone', phone.isValid, phone.e164Format, phone.lineType, phone.country?.name);

const byIp = await client.verification.validatePhoneByIp(EXAMPLE_PHONE, { ip: EXAMPLE_IP });
console.log('phone by ip', byIp.isValid, byIp.country?.isoAlpha2);

const email = await client.verification.verifyEmail(EXAMPLE_EMAIL);
console.log('email', email.inputData, email.isValid, email.isSyntaxValid, email.isDisposable);
