// BigDataCloud — Verification Sample
import { BigDataCloudClient } from '../dist/index.mjs';
const client = BigDataCloudClient.fromEnvironment();

console.log('=== Phone Validation ===');
const phone = await client.verification.validatePhone('+61412345678', 'AU');
console.log(`Valid:         ${phone.isValid}`);
console.log(`E.164:         ${phone.e164Format}`);
console.log(`International: ${phone.internationalFormat}`);
console.log(`National:      ${phone.nationalFormat}`);
console.log(`Line Type:     ${phone.lineType}`);
console.log(`Country:       ${phone.country.name} (${phone.country.isoAlpha2})`);

console.log('\n=== Phone Validation (invalid number) ===');
const invalid = await client.verification.validatePhone('+61199999999', 'AU');
console.log(`Valid:     ${invalid.isValid}`);
console.log(`E.164:     ${invalid.e164Format}`);
console.log(`Line Type: ${invalid.lineType}`);

console.log('\n=== Phone Validation by IP ===');
const byIp = await client.verification.validatePhoneByIp('+442012345678', '8.8.8.8');
console.log(`Valid:     ${byIp.isValid}`);
console.log(`E.164:     ${byIp.e164Format}`);
console.log(`Line Type: ${byIp.lineType}`);
console.log(`Country:   ${byIp.country.name}`);

console.log('\n=== Email Verification ===');
const email = await client.verification.verifyEmail('user@bigdatacloud.com');
console.log(`Input:          ${email.inputData}`);
console.log(`Valid:          ${email.isValid}`);
console.log(`Syntax Valid:   ${email.isSyntaxValid}`);
console.log(`Mail Server:    ${email.isMailServerDefined}`);
console.log(`Spammer Domain: ${email.isKnownSpammerDomain}`);
console.log(`Disposable:     ${email.isDisposable}`);

console.log('\n=== Email Verification (disposable) ===');
const disp = await client.verification.verifyEmail('test@mailinator.com');
console.log(`Valid:      ${disp.isValid}`);
console.log(`Disposable: ${disp.isDisposable}`);
