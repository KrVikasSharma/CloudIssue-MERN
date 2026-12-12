import dotenv from 'dotenv';

function requireMongoUri(value) {
  if (!value || !/^mongodb(?:\+srv)?:\/\//.test(value)) {
    throw new Error('MONGODB_URI must be a MongoDB connection URI.');
  }

  return value;
}

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  return port;
}

function parseFrontendOrigin(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== value) {
      throw new Error();
    }

    return url.origin;
  } catch {
    throw new Error('FRONTEND_ORIGIN must be a valid HTTP or HTTPS origin.');
  }
}

export function loadEnv() {
  dotenv.config();

  const host = process.env.HOST || '127.0.0.1';
  if (host !== '127.0.0.1') {
    throw new Error('HOST must be 127.0.0.1.');
  }

  return Object.freeze({
    port: parsePort(process.env.PORT || '5000'),
    host,
    mongoUri: requireMongoUri(process.env.MONGODB_URI),
    frontendOrigin: parseFrontendOrigin(
      process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    ),
  });
}
