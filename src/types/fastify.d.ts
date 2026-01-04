import Stripe from "stripe";

declare module "fastify" {
  interface FastifyInstance {
    stripe: Stripe;
  }

  interface FastifyRequest {
    rawBody?: Buffer;
  }
}
