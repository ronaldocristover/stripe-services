import { FastifyPluginAsync } from "fastify";
import { createPaymentIntent, retrievePaymentIntent } from "./handler.js";
import { createPaymentIntentSchema, retrievePaymentIntentSchema } from "./schema.js";

const paymentRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post(
    "/payments/intent",
    {
      schema: createPaymentIntentSchema,
    },
    createPaymentIntent
  );

  fastify.get(
    "/payments/intent/:id",
    {
      schema: retrievePaymentIntentSchema,
    },
    retrievePaymentIntent
  );
};

export default paymentRoutes;
