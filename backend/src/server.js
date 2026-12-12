import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { loadEnv } from './config/env.js';

async function listen(server) {
  await once(server, 'listening');
}

export async function startServer() {
  const config = loadEnv();
  await connectDatabase(config.mongoUri);

  let server;
  try {
    const app = createApp({ frontendOrigin: config.frontendOrigin });
    server = app.listen(config.port, config.host);
    await listen(server);
  } catch (startupError) {
    try {
      await disconnectDatabase();
    } catch (disconnectError) {
      throw new AggregateError(
        [startupError, disconnectError],
        'Server startup failed and database cleanup was unsuccessful.',
      );
    }

    throw startupError;
  }

  let shuttingDown = false;

  const shutdown = () => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;

    server.close(async (serverError) => {
      try {
        await disconnectDatabase();
      } catch {
        process.exitCode = 1;
      }

      if (serverError) {
        process.exitCode = 1;
      }
    });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  return server;
}

const isMainModule =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  startServer().catch(() => {
    console.error('Backend startup failed.');
    process.exitCode = 1;
  });
}
