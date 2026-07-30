export class BigDataCloudError extends Error {
  /**
   * The API's own `description` field, when present.
   * BigDataCloud REST errors are shaped `{"status":403,"description":"..."}` —
   * this surfaces the human-readable reason without parsing `responseBody`
   * yourself, e.g. "access denied or your quota limit has been exceeded".
   */
  public readonly apiDescription?: string;

  constructor(
    message: string,
    public readonly statusCode: number = 0,
    public readonly responseBody: string = '',
    apiDescription?: string,
    cause?: unknown,
  ) {
    super(message);
    this.name = 'BigDataCloudError';
    this.apiDescription = apiDescription;
    if (cause !== undefined) {
      (this as { cause?: unknown }).cause = cause;
    }
  }
}
