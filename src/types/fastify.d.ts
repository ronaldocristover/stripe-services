import Stripe from "stripe";

declare module "fastify" {
  interface FastifyInstance {
    stripe: Stripe;
    config: {
      NODE_ENV: string;
      PORT: string;
      HOST: string;
      LOG_LEVEL: string;
      STRIPE_SECRET_KEY: string;
      STRIPE_WEBHOOK_SECRET: string;
      API_KEY?: string;
    };
  }

  interface FastifyRequest {
    rawBody?: Buffer;
  }
}
