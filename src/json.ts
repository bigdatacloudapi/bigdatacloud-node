/**
 * JSON.parse drops digits past 2^53. Only the address-count fields need the
 * exact integer; every other number stays as JSON.parse produced it.
 */
const EXACT_COUNT_KEYS = new Set(['totalAddresses', 'totalAnnounced', 'size']);
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);
const HUGE_INTEGER = /\d{16}/;

interface ParseContext {
  source?: string;
}

export function parseJson(text: string): unknown {
  if (!HUGE_INTEGER.test(text)) return JSON.parse(text);
  return JSON.parse(text, (key: string, value: unknown, context?: ParseContext) => {
    if (!EXACT_COUNT_KEYS.has(key)) return value;
    const source = context?.source;
    if (typeof source !== 'string' || !/^-?(?:0|[1-9]\d*)$/.test(source)) return value;
    try {
      const big = BigInt(source);
      if (big > MAX_SAFE || big < -MAX_SAFE) return big;
    } catch {
      return value;
    }
    return value;
  });
}

/** JSON.stringify replacer. Bigints become decimal strings; nothing else changes. */
export function bigintReplacer(_key: string, value: unknown): unknown {
  return typeof value === 'bigint' ? value.toString() : value;
}

/**
 * A JSON-safe copy of `value`. Bigints become decimal strings.
 * Use this for `raw`, which is the parsed payload and can hold a bigint.
 */
export function toJsonSafe(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, bigintReplacer));
}
