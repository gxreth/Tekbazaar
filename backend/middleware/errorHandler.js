// Runs when no route matched
function notFound(req, res) {
  res.status(404).json({ error: 'API endpoint not found' });
}

// Runs when a route throws. Details are logged, never sent to the client.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server' : err.message });
}

module.exports = { notFound, errorHandler };
