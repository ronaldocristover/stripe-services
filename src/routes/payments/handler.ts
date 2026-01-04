import { FastifyRequest, FastifyReply } from "fastify";
import Stripe from "stripe";

interface CreatePaymentIntentBody {
  amount: number;
  currency: string;
  customer_id?: string;
  metadata?: Record<string, string>;
}

export async function createPaymentIntent(
  request: FastifyRequest<{ Body: CreatePaymentIntentBody }>,
  reply: FastifyReply
) {
  const { amount, currency, customer_id, metadata } = request.body;

  try {
    const paymentIntentParams: Stripe.PaymentIntentCreateParams = {
      amount: Math.round(amount * 100), // Convert to cents
      currency: currency.toLowerCase(),
      metadata: metadata || {},
    };

    if (customer_id) {
      paymentIntentParams.customer = customer_id;
    }

    const paymentIntent = await request.server.stripe.paymentIntents.create(
      paymentIntentParams
    );

    request.log.info({ paymentIntentId: paymentIntent.id }, "Payment intent created");

    return reply.send({
      id: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
    });
  } catch (error) {
    request.log.error(error, "Failed to create payment intent");
    throw fastify.httpErrors.internalServerError("Failed to create payment intent");
  }
}

export async function retrievePaymentIntent(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = request.params;

  try {
    const paymentIntent = await request.server.stripe.paymentIntents.retrieve(id);

    return reply.send({
      id: paymentIntent.id,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      status: paymentIntent.status,
      metadata: paymentIntent.metadata,
      created: paymentIntent.created,
    });
  } catch (error) {
    request.log.error(error, "Failed to retrieve payment intent");
    throw fastify.httpErrors.notFound("Payment intent not found");
  }
}
