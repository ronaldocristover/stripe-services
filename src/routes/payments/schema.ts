export interface CreatePaymentIntentBody {
  amount: number;
  currency: string;
  customer_id?: string;
  metadata?: Record<string, string>;
}

export const createPaymentIntentSchema = {
  body: {
    type: "object",
    required: ["amount", "currency"],
    properties: {
      amount: { type: "number", minimum: 0.5 },
      currency: { type: "string", minLength: 3, maxLength: 3 },
      customer_id: { type: "string" },
      metadata: { type: "object", additionalProperties: { type: "string" } },
    },
  },
};

interface RetrievePaymentIntentParams {
  id: string;
}

export const retrievePaymentIntentSchema = {
  params: {
    type: "object",
    required: ["id"],
    properties: {
      id: { type: "string" },
    },
  },
};
