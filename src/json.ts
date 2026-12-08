/**
 * JSON.parse drops digits past 2^53. Address counts can be 128-bit integers,
 * so those tokens are decoded as bigint and every other value stays as JSON.parse left it.
 */
const MARK = '\u0000bdc-int:';
const MAX_SAFE = BigInt(Number.MAX_SAFE_INTEGER);

export function parseJson(text: string): unknown {
  return revive(JSON.parse(markUnsafeIntegers(text)));
}

function markUnsafeIntegers(text: string): string {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    if (c === '"') {
      const start = i;
      i += 1;
      while (i < text.length) {
        if (text[i] === '\\') {
          i += 2;
          continue;
        }
        if (text[i] === '"') {
          i += 1;
          break;
        }
        i += 1;
      }
      out += text.slice(start, i);
      continue;
    }
    if (c === '-' || (c >= '0' && c <= '9')) {
      const token = readNumber(text, i);
      if (token.integer) {
        try {
          const big = BigInt(token.lexeme);
          if (big > MAX_SAFE || big < -MAX_SAFE) {
            out += `"\\u0000bdc-int:${token.lexeme}"`;
            i = token.end;
            continue;
          }
        } catch {
          // Leave a token JSON.parse will reject.
        }
      }
      out += token.lexeme;
      i = token.end;
      continue;
    }
    out += c;
    i += 1;
  }
  return out;
}

function readNumber(text: string, start: number): { end: number; integer: boolean; lexeme: string } {
  let i = start;
  if (text[i] === '-') i += 1;
  const digitsAt = i;
  while (i < text.length && text[i]! >= '0' && text[i]! <= '9') i += 1;
  if (i === digitsAt) return { end: start + 1, integer: false, lexeme: text[start]! };
  let integer = true;
  if (i < text.length && (text[i] === '.' || text[i] === 'e' || text[i] === 'E')) {
    integer = false;
    if (text[i] === '.') {
      i += 1;
      while (i < text.length && text[i]! >= '0' && text[i]! <= '9') i += 1;
    }
    if (i < text.length && (text[i] === 'e' || text[i] === 'E')) {
      i += 1;
      if (i < text.length && (text[i] === '+' || text[i] === '-')) i += 1;
      while (i < text.length && text[i]! >= '0' && text[i]! <= '9') i += 1;
    }
  }
  return { end: i, integer, lexeme: text.slice(start, i) };
}

function revive(value: unknown): unknown {
  if (typeof value === 'string' && value.startsWith(MARK)) return BigInt(value.slice(MARK.length));
  if (Array.isArray(value)) return value.map(revive);
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) out[key] = revive(item);
    return out;
  }
  return value;
}
