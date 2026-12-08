import { readFileSync, writeFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const body = `/** Generated from package.json. Do not edit. */\nexport const INJECTED_SDK_VERSION = ${JSON.stringify(pkg.version)};\n`;
writeFileSync(new URL('../src/version.generated.ts', import.meta.url), body);
