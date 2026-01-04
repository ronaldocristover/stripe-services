# Stripe Service API Documentation

This directory contains API documentation in [Bruno](https://www.usebruno.com/) format (v2.15.1).

## What is Bruno?

Bruno is an open-source API client that:
- Is privacy-focused (data stays on your machine)
- Uses plain text markup for API collections
- Is Git-friendly (version control your API collections)
- Is fast and lightweight
- Supports scripting and testing

## Installation

Download Bruno from: https://www.usebruno.com/download/

## Usage

1. Open Bruno application
2. Click "Import" and select this folder (`api-doc/stripe-service`)
3. Choose your environment (Local or Production)
4. Run requests by clicking the "Send" button

## API Endpoints

### Health Checks
- `GET /health` - Health check endpoint
- `GET /ready` - Readiness check (tests Stripe connectivity)

### Payments
- `POST /api/v1/payments/intent` - Create a payment intent
- `GET /api/v1/payments/intent/:id` - Retrieve a payment intent

### Webhooks
- `POST /webhooks/stripe` - Stripe webhook handler

## Environments

### Local
- Base URL: `http://localhost:3000`
- For local development

### Production
- Base URL: `https://your-production-domain.com`
- For production environment

## Collection Structure

```
api-doc/
└── stripe-service/
    ├── bruno.json                      # Collection metadata (required)
    ├── health-check.bru                # GET /health
    ├── ready-check.bru                 # GET /ready
    ├── create-payment-intent.bru       # POST /api/v1/payments/intent
    ├── retrieve-payment-intent.bru     # GET /api/v1/payments/intent/:id
    ├── webhook-stripe.bru              # POST /webhooks/stripe
    └── environments/
        ├── Local.bru                   # Local environment (localhost:3000)
        └── Production.bru              # Production environment
```

## Configuration

### Environment Variables

The collection uses these environment variables:

- `BASE_URL` - The base URL of the API
- `STRIPE_WEBHOOK_SIGNATURE` - Stripe webhook signature for testing
- `payment_intent_id` - Sample payment intent ID for retrieval tests

### Authentication

Currently, the API doesn't require authentication. If you add authentication, you can configure it in Bruno using:
- Headers
- Bearer tokens
- API keys
- OAuth 2.0

## Scripts

Some requests include scripts for:
- **Pre-request**: Validate input data, set dynamic values
- **Post-response**: Test and validate responses

## Tips

1. **Run in order**: Execute requests in the order they appear (health checks first)
2. **Save responses**: Use the "Save Response" feature to debug
3. **Use environments**: Switch between Local and Production environments
4. **Version control**: All changes to the collection can be committed to Git
5. **Export**: You can export to other formats (OpenAPI, Postman, etc.) if needed

## Webhook Testing

For webhook testing, you'll need to:
1. Use the Stripe CLI to forward webhooks to your local server
2. Or use a tool like ngrok to expose your local server
3. Update the `stripe-signature` header with the actual signature

Example with Stripe CLI:
```bash
stripe listen --forward-to localhost:3000/webhooks/stripe
```

## Support

For Bruno documentation and support:
- Docs: https://docs.usebruno.com/
- GitHub: https://github.com/usebruno/bruno
- Discord: https://discord.com/invite/KKZSDAW
