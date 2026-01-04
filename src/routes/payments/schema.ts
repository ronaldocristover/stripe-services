import { JSONSchemaType } from "fastify";

interface CreatePaymentIntentBody {
  amount: number;
  currency: string;
  customer_id?: string;
  metadata?: Record<string, string>;
}

export const createPaymentIntentSchema: JSONSchemaType<{
  Body: CreatePaymentIntentBody;
}> = {
  body: {
    type: "object",
    required: ["amount", "currency"],
    properties: {
      amount: { type: "number", minimum: 0.5 },
      currency: { type: "string", minLength: 3, maxLength: 3 },
      customer_id: { type: "string" },
      metadata: { type: "object" },
    },
  },
};

interface RetrievePaymentIntentParams {
  id: string;
}

export const retrievePaymentIntentSchema: JSONSchemaType<{
  Params: RetrievePaymentIntentParams;
}> = {
  params: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string" },
    },
  },
};
