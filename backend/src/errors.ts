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

export const VALIDATION_ERROR = {
  status: 400,
  error: "validation_error",
  message: "The request failed validation",
} as const;
