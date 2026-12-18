/**
 * Error codes the API's endpoints return, each with its HTTP status and a short message.
 *
 * One constant per error an endpoint declares in its responses, so the route
 * registration and the eventual handler share the same status and body.
 */

export const EMAIL_ALREADY_IN_USE = {
  status: 409,
  error: "email_already_in_use",
  message: "That email already has an account",
} as const;

export const SIGN_IN_FAILED = {
  status: 401,
  error: "sign_in_failed",
  message: "Incorrect email or password",
} as const;

export const SESSION_INVALID = {
  status: 401,
  error: "session_invalid",
  message: "Session is invalid, revoked or expired",
} as const;

export const NAME_TAKEN = {
  status: 409,
  error: "name_taken",
  message: "name is taken",
} as const;

export const VALIDATION_ERROR = {
  status: 400,
  error: "validation_error",
  message: "The request failed validation",
} as const;

export const SHELF_NOT_FOUND = {
  status: 404,
  error: "shelf_not_found",
  message: "Shelf not found",
} as const;

export const BOOK_NOT_FOUND = {
  status: 404,
  error: "book_not_found",
  message: "Book not found",
} as const;

export const SHELF_FULL = {
  status: 409,
  error: "shelf_full",
  message: "This shelf has reached its book limit",
} as const;
