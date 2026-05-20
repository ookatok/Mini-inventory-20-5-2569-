/**
 * Custom application error classes for centralized error handling.
 * Stack: TypeScript, custom error mapping.
 */

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public errors: any = {}
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string = 'Validation failed', errors: any = {}) {
    super(400, message, errors);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(404, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(403, message);
  }
}
