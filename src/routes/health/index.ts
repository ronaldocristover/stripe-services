import { FastifyPluginAsync } from "fastify";

const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get("/health", async () => {
    return {
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });

  fastify.get("/ready", async () => {
    try {
      await fastify.stripe.balance.retrieve();
      return { status: "ready" };
    } catch (error) {
      throw fastify.httpErrors.serviceUnavailable("Service not ready");
    }
  });
};

export default healthRoutes;
