/** Error with an HTTP status code. Thrown by controllers, formatted by errorHandler. */
class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}
module.exports = ApiError;
