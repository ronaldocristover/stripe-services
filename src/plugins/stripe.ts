import fp from "fastify-plugin";
import Stripe from "stripe";
import { FastifyPluginAsync } from "fastify";

const stripePlugin: FastifyPluginAsync = async (fastify) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2023-10-16",
    typescript: true,
  });

  fastify.decorate("stripe", stripe);
};

export default fp(stripePlugin, {
  name: "stripe-plugin",
});
