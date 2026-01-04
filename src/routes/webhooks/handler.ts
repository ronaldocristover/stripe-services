import { FastifyRequest, FastifyReply } from "fastify";
import Stripe from "stripe";

export async function handleWebhook(
  request: FastifyRequest<{ Body: Buffer }>,
  reply: FastifyReply
) {
  const sig = request.headers["stripe-signature"] as string;

  if (!sig) {
    return reply.code(400).send({ error: "Missing stripe-signature header" });
  }

  try {
    const event = request.server.stripe.webhooks.constructEvent(
      request.rawBody!,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );

    request.log.info({ eventType: event.type }, "Received webhook");

    switch (event.type) {
      case "payment_intent.succeeded":
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        request.log.info(
          { paymentIntentId: paymentIntent.id },
          "Payment succeeded"
        );
        break;

      case "payment_intent.payment_failed":
        request.log.warn({ paymentIntent: event.data.object }, "Payment failed");
        break;

      case "customer.created":
        request.log.info({ customer: event.data.object }, "Customer created");
        break;

      case "invoice.paid":
        request.log.info({ invoice: event.data.object }, "Invoice paid");
        break;

      case "invoice.payment_failed":
        request.log.warn({ invoice: event.data.object }, "Invoice payment failed");
        break;

      default:
        request.log.info({ eventType: event.type }, "Unhandled event type");
    }

    return reply.send({ received: true });
  } catch (err) {
    request.log.error(err, "Webhook error");
    return reply.code(400).send({ error: `Webhook Error: ${(err as Error).message}` });
  }
}
