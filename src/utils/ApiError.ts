/**
 * Custom API error class.
 * Carries an HTTP status code alongside the error message
 * so the global error handler can respond consistently.
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Capture the correct prototype chain in TypeScript
    Object.setPrototypeOf(this, new.target.prototype);

    // Capture stack trace (V8 engines)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}
