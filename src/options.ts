import { configurationError } from './error.js';

export interface LanguageOption {
  localityLanguage?: string;
}

export function languageParam(value?: string | LanguageOption | null): string | undefined {
  if (value === undefined) return undefined;
  if (value === null || (typeof value !== 'string' && (typeof value !== 'object' || Array.isArray(value)))) {
    throw configurationError('localityLanguage must be a string or an options object.');
  }
  const raw = typeof value === 'string' ? value : value.localityLanguage;
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== 'string') {
    throw configurationError('localityLanguage must be a string.');
  }
  const trimmed = raw.trim();
  return trimmed === '' ? undefined : trimmed;
}

export function requiredString(name: string, value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw configurationError(`${name} must be a non-empty string.`);
  }
  return value.trim();
}

export function optionalString(name: string, value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return requiredString(name, value);
}

export function optionalIp(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return requiredString('ip', value);
}

export function optionalBoolean(name: string, value: boolean | undefined): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') {
    throw configurationError(`${name} must be a boolean when provided.`);
  }
  return value;
}

export function integerParam(
  name: string,
  value: number | undefined,
  bounds?: { min?: number; max?: number },
): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw configurationError(`${name} must be an integer.`);
  }
  const min = bounds?.min;
  const max = bounds?.max;
  if ((min !== undefined && value < min) || (max !== undefined && value > max)) {
    if (min !== undefined && max !== undefined) {
      throw configurationError(`${name} must be an integer from ${min} to ${max}.`);
    }
    if (min !== undefined) {
      throw configurationError(`${name} must be an integer greater than or equal to ${min}.`);
    }
    throw configurationError(`${name} must be an integer.`);
  }
  return value;
}

export function assertCoordinates(latitude: number, longitude: number): void {
  if (typeof latitude !== 'number' || Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
    throw configurationError('latitude must be a number from -90 to 90.');
  }
  if (typeof longitude !== 'number' || Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
    throw configurationError('longitude must be a number from -180 to 180.');
  }
}

const warnedMethods = new Set<string>();

export function deprecatedPositional(method: string): void {
  if (warnedMethods.has(method)) return;
  warnedMethods.add(method);
  process.emitWarning(
    `${method}: positional paging arguments are deprecated. Pass an options object instead.`,
    'DeprecationWarning',
  );
}
