import { FastifyPluginAsync } from "fastify";
import healthRoutes from "./health/index.js";
import webhookRoutes from "./webhooks/index.js";
import paymentRoutes from "./payments/index.js";

const routes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(healthRoutes);
  await fastify.register(webhookRoutes);
  await fastify.register(paymentRoutes, { prefix: "/api/v1" });
};

export default routes;
