import { FastifyPluginAsync } from "fastify";
import rawBody from "fastify-raw-body";
import { handleWebhook } from "./handler.js";

const webhookRoutes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(rawBody, {
    field: "rawBody",
    global: false,
    routes: ["/webhooks/stripe"],
    encoding: "utf8",
  });

  fastify.post(
    "/webhooks/stripe",
    {
      config: { rawBody: true },
    },
    handleWebhook
  );
};

export default webhookRoutes;
