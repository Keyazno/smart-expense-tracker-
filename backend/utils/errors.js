function jsonError(message) {
  const text = String(message || "Request failed");
  return { message: text, msg: text };
}

function notFoundHandler(req, res) {
  res.status(404).json(jsonError("Not found"));
}

function errorHandler(err, req, res, next) {
  const status = Number(err?.status || err?.statusCode) || 500;

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(status).json(jsonError(err?.message || "Server error"));
}

module.exports = { errorHandler, notFoundHandler, jsonError };

