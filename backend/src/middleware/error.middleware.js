export function errorHandler(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const errorStatus = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(errorStatus) && errorStatus >= 400 && errorStatus <= 599
      ? errorStatus
      : 500;
  let message = 'Request failed';

  if (statusCode === 400) {
    message =
      error.type === 'entity.parse.failed'
        ? 'Malformed JSON request'
        : 'Invalid request';
  } else if (statusCode === 404) {
    message =
      error.code === 'ISSUE_NOT_FOUND' ? 'Issue not found' : 'Route not found';
  } else if (statusCode === 413) {
    message = 'Request body too large';
  } else if (statusCode === 429) {
    message = 'Too many requests';
  } else if (statusCode >= 500) {
    message = 'Internal server error';
  }

  return res.status(statusCode).json({ error: { message } });
}
