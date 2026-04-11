export class BigDataCloudError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 0,
    public readonly responseBody: string = '',
  ) {
    super(message);
    this.name = 'BigDataCloudError';
  }
}
