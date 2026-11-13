export class HttpError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Express 4 does not catch a rejected promise from an async route.
// Wrapping the handler sends that rejection to the error middleware.
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function hasOperatorKey(value) {
  if (!value || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(hasOperatorKey);
  return Object.entries(value).some(([key, nested]) => key.startsWith('$') || hasOperatorKey(nested));
}
