export type ApiFieldError = {
  field: string;
  message: string;
};

export class ApiError extends Error {
  statusCode: number;
  errors?: ApiFieldError[];
  isOperational: boolean;

  constructor(statusCode: number, message: string, errors?: ApiFieldError[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}
