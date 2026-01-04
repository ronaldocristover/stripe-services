import fp from "fastify-plugin";
import cors from "@fastify/cors";
import { FastifyPluginAsync } from "fastify";

const corsPlugin: FastifyPluginAsync = async (fastify) => {
  await fastify.register(cors, {
    origin: fastify.config.NODE_ENV === "production" ? ["https://yourdomain.com"] : true,
  });
};

export default fp(corsPlugin, {
  name: "cors-plugin",
});
