import { buildApp } from "./app.js";
import { validateEnv } from "./config/env.js";

async function start() {
  const env = validateEnv();
  const app = await buildApp();

  try {
    await app.listen({
      port: parseInt(env.PORT),
      host: env.HOST,
    });

    console.log(`🚀 Server running on http://${env.HOST}:${env.PORT}`);
    console.log(`📝 Environment: ${env.NODE_ENV}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
