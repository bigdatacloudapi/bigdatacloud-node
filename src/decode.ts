import { BigDataCloudError } from './error.js';

/** Fail when a 200 body was not a JSON object. Unknown fields never throw; a non-object body does. */
export function expectModel<T>(value: T | null, path: string): T {
  if (value === null) {
    throw new BigDataCloudError({
      kind: 'Server',
      message: `BigDataCloud response from '${path}' was not a JSON object.`,
      statusCode: 200,
      path,
    });
  }
  return value;
}
