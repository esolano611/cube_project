import 'dotenv/config';
import { env } from './config/env.js';
import { buildApp } from './app.js';

async function start(): Promise<void> {
  const app = buildApp();

  try {
    await app.listen({
      host: '0.0.0.0',
      port: env.PORT,
    });
    app.log.info(`API listening on :${env.PORT}`);
  } catch (error) {
    app.log.error(error);
    process.exitCode = 1;
  }
}

void start();
