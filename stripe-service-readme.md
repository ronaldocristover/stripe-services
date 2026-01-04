# Fastify Production-Ready Project Structure

```
stripe-service/
├── src/
│   ├── config/
│   │   ├── index.ts              # Configuration loader
│   │   ├── env.ts                # Environment variables validation
│   │   └── logger.ts             # Logger configuration
│   │
│   ├── plugins/
│   │   ├── stripe.ts             # Stripe plugin
│   │   ├── cors.ts               # CORS plugin
│   │   ├── helmet.ts             # Security headers
│   │   └── sensible.ts           # Sensible defaults
│   │
│   ├── routes/
│   │   ├── index.ts              # Routes aggregator
│   │   ├── health/
│   │   │   ├── index.ts          # Health check routes
│   │   │   └── schema.ts         # Health check schemas
│   │   ├── webhooks/
│   │   │   ├── index.ts          # Webhook routes
│   │   │   ├── handler.ts        # Webhook handlers
│   │   │   └── schema.ts         # Webhook schemas
│   │   └── payments/
│   │       ├── index.ts          # Payment routes
│   │       ├── handler.ts        # Payment handlers
│   │       └── schema.ts         # Payment schemas
│   │
│   ├── services/
│   │   ├── stripe.service.ts     # Stripe business logic
│   │   ├── payment.service.ts    # Payment processing
│   │   └── webhook.service.ts    # Webhook processing
│   │
│   ├── utils/
│   │   ├── errors.ts             # Custom error classes
│   │   ├── validation.ts         # Custom validators
│   │   └── helpers.ts            # Helper functions
│   │
│   ├── types/
│   │   ├── index.ts              # Type definitions
│   │   ├── stripe.types.ts       # Stripe types
│   │   └── fastify.d.ts          # Fastify type extensions
│   │
│   ├── middleware/
│   │   ├── auth.ts               # Authentication middleware
│   │   └── error-handler.ts     # Error handling middleware
│   │
│   ├── app.ts                    # Fastify app setup
│   └── server.ts                 # Server entry point
│
├── tests/
│   ├── unit/
│   │   ├── services/
│   │   └── utils/
│   ├── integration/
│   │   └── routes/
│   └── helpers/
│       └── test-helper.ts
│
├── .env.example
├── .env.development
├── .env.production
├── .gitignore
├── .eslintrc.js
├── .prettierrc
├── tsconfig.json
├── package.json
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── README.md
└── api-doc/
    └── stripe-service/
        ├── bruno.json              # Bruno collection metadata
        ├── Health Check.bru        # GET /health
        ├── Ready Check.bru         # GET /ready
        ├── Create Payment Intent.bru    # POST /api/v1/payments/intent
        ├── Retreive Payment Intent.bru  # GET /api/v1/payments/intent/:id
        ├── Webhook Stripe.bru     # POST /webhooks/stripe
        └── environments/
            ├── Local.bru           # Local environment variables
            └── Production.bru      # Production environment variables
```

## Key Files Implementation

### 1. package.json

```json
{
  "name": "stripe-service",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write \"src/**/*.ts\""
  },
  "dependencies": {
    "fastify": "^4.25.0",
    "@fastify/cors": "^8.5.0",
    "@fastify/helmet": "^11.1.1",
    "@fastify/sensible": "^5.5.0",
    "@fastify/env": "^4.3.0",
    "@fastify/raw-body": "^4.3.0",
    "stripe": "^14.9.0",
    "dotenv": "^17.2.3",
    "pino": "^8.17.0",
    "pino-pretty": "^10.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "tsx": "^4.7.0",
    "vitest": "^1.0.0",
    "@vitest/coverage-v8": "^1.0.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0"
  }
}
```

### 2. src/config/env.ts

```typescript
import { config } from "dotenv";
import { z } from "zod";

// Load environment variables from .env file
config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.string().default("3000"),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  API_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(): Env {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error("❌ Invalid environment variables:", error);
    process.exit(1);
  }
}
```

### 3. src/app.ts

```typescript
import Fastify from "fastify";
import { validateEnv } from "./config/env.js";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import sensible from "@fastify/sensible";
import stripePlugin from "./plugins/stripe.js";
import routes from "./routes/index.js";

export async function buildApp() {
  const env = validateEnv();

  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      transport:
        env.NODE_ENV === "development"
          ? {
              target: "pino-pretty",
              options: {
                colorize: true,
                translateTime: "HH:MM:ss Z",
                ignore: "pid,hostname",
              },
            }
          : undefined,
    },
  });

  // Plugins
  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(cors, {
    origin: env.NODE_ENV === "production" ? ["https://yourdomain.com"] : true,
  });

  await app.register(sensible);
  await app.register(stripePlugin);

  // Routes
  await app.register(routes);

  // Error handler
  app.setErrorHandler((error, request, reply) => {
    app.log.error(error);

    reply.status(error.statusCode || 500).send({
      error: error.name,
      message: error.message,
      statusCode: error.statusCode || 500,
    });
  });

  return app;
}
```

### 4. src/server.ts

```typescript
import { buildApp } from "./app.js";
import { validateEnv } from "./config/env.js";

async function start() {
  const env = validateEnv();
  const app = await buildApp();

  try {
    await app.listen({
      port: parseInt(env.PORT),
      host: env.HOST,
    });

    console.log(`🚀 Server running on http://${env.HOST}:${env.PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
```

### 5. src/plugins/stripe.ts

```typescript
import fp from "fastify-plugin";
import Stripe from "stripe";
import { FastifyPluginAsync } from "fastify";

declare module "fastify" {
  interface FastifyInstance {
    stripe: Stripe;
  }
}

const stripePlugin: FastifyPluginAsync = async (fastify) => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2023-10-16",
    typescript: true,
  });

  fastify.decorate("stripe", stripe);
};

export default fp(stripePlugin);
```

### 6. src/routes/webhooks/index.ts

```typescript
import { FastifyPluginAsync } from "fastify";
import rawBody from "@fastify/raw-body";
import { handleWebhook } from "./handler.js";

const webhookRoutes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(rawBody, {
    field: "rawBody",
    global: false,
    routes: ["/webhooks/stripe"],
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
```

### 7. src/routes/webhooks/handler.ts

```typescript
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
        // Handle successful payment
        request.log.info(
          { paymentIntentId: paymentIntent.id },
          "Payment succeeded"
        );
        break;

      case "payment_intent.payment_failed":
        // Handle failed payment
        break;

      case "customer.created":
        // Handle customer creation
        break;

      default:
        request.log.info({ eventType: event.type }, "Unhandled event type");
    }

    return reply.send({ received: true });
  } catch (err) {
    request.log.error(err, "Webhook error");
    return reply.code(400).send({ error: `Webhook Error: ${err.message}` });
  }
}
```

### 8. src/routes/health/index.ts

```typescript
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
    // Check dependencies (database, external services, etc.)
    try {
      // Test Stripe connection
      await fastify.stripe.balance.retrieve();
      return { status: "ready" };
    } catch (error) {
      throw fastify.httpErrors.serviceUnavailable("Service not ready");
    }
  });
};

export default healthRoutes;
```

### 9. src/routes/index.ts

```typescript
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
```

### 10. .env.example

```bash
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
LOG_LEVEL=info

STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Optional
API_KEY=your_api_key_for_authentication
```

### 11. tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "lib": ["ES2022"],
    "moduleResolution": "node",
    "rootDir": "./src",
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### 12. src/types/fastify.d.ts

```typescript
import Stripe from "stripe";

declare module "fastify" {
  interface FastifyInstance {
    stripe: Stripe;
    config: {
      NODE_ENV: string;
      PORT: string;
      HOST: string;
      LOG_LEVEL: string;
      STRIPE_SECRET_KEY: string;
      STRIPE_WEBHOOK_SECRET: string;
      API_KEY?: string;
    };
  }

  interface FastifyRequest {
    rawBody?: Buffer;
  }
}
```

### 13. src/routes/payments/schema.ts

```typescript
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
```

### 14. src/routes/payments/handler.ts

```typescript
import { FastifyRequest, FastifyReply } from "fastify";
import Stripe from "stripe";
import { CreatePaymentIntentBody } from "./schema.js";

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
    throw request.server.httpErrors.internalServerError("Failed to create payment intent");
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
    throw request.server.httpErrors.notFound("Payment intent not found");
  }
}
```

### 15. src/plugins/cors.ts

```typescript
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
```

## Production Considerations

1. **Environment Variables**: Always validate with zod or similar
2. **Logging**: Use structured logging (Pino) with proper log levels
3. **Error Handling**: Centralized error handler with proper status codes
4. **Health Checks**: `/health` for liveness, `/ready` for readiness
5. **Security**: Helmet, CORS, rate limiting
6. **Testing**: Unit + integration tests
7. **Docker**: Add Dockerfile for containerization
8. **CI/CD**: Add GitHub Actions or similar
9. **Monitoring**: Add metrics (Prometheus) and tracing (OpenTelemetry)
10. **API Documentation**: Bruno collections for API testing and documentation (see API Documentation section below)

---

## API Documentation

This project includes API documentation in [Bruno](https://www.usebruno.com/) format (v2.15.1).

### What is Bruno?

Bruno is an open-source, privacy-focused API client that:
- Stores data locally (no cloud synchronization)
- Uses plain text markup for API collections
- Is Git-friendly (version control your API collections)
- Is fast and lightweight
- Supports scripting and testing

### Collection Structure

```
api-doc/
└── stripe-service/
    ├── bruno.json                          # Collection metadata
    ├── Health Check.bru                    # GET /health
    ├── Ready Check.bru                     # GET /ready
    ├── Create Payment Intent.bru           # POST /api/v1/payments/intent
    ├── Retreive Payment Intent.bru         # GET /api/v1/payments/intent/:id
    ├── Webhook Stripe.bru                  # POST /webhooks/stripe
    └── environments/
        ├── Local.bru                       # Local environment (localhost:3000)
        └── Production.bru                  # Production environment
```

### Installation

Download Bruno from: https://www.usebruno.com/download/

### Usage

1. Open Bruno application
2. Click **File → Import → Folder**
3. Select the `api-doc/stripe-service/` folder
4. Choose your environment (Local or Production)
5. Run requests by clicking the **Send** button

### Available Endpoints

#### Health Checks
- **GET** `/health` - Health check endpoint
  - Response: `{ status, timestamp, uptime }`

- **GET** `/ready` - Readiness check (tests Stripe connectivity)
  - Response: `{ status }`

#### Payments
- **POST** `/api/v1/payments/intent` - Create a payment intent
  ```json
  {
    "amount": 1000,
    "currency": "usd",
    "customer_id": "cus_NffifDjLSRnHKk",
    "metadata": {
      "order_id": "order_12345",
      "customer_email": "test@example.com"
    }
  }
  ```

- **GET** `/api/v1/payments/intent/:id` - Retrieve a payment intent
  - Uses `{{PAYMENT_INTENT_ID}}` variable

#### Webhooks
- **POST** `/webhooks/stripe` - Stripe webhook handler
  - Headers: `stripe-signature`
  - Sample event: `payment_intent.succeeded`

### Environment Variables

The collection uses these environment variables:

| Variable | Local Value | Description |
|----------|-------------|-------------|
| `BASE_URL` | `http://localhost:3000` | API base URL |
| `PAYMENT_INTENT_ID` | `pi_3NvzPBLuLSRnHKk1a9B7zPqr` | Sample payment intent ID |

### Bruno File Format

#### bruno.json (Collection Metadata)
```json
{
  "version": "1",
  "name": "Stripe Service API",
  "type": "collection"
}
```

#### Environment File (Local.bru)
```
vars {
  BASE_URL: http://localhost:3000
  PAYMENT_INTENT_ID: "pi_3NvPBLuLSRnHKk1a9B7zPqr"
}
```

#### Request File (Health Check.bru)
```
meta {
  name: Health Check
  type: http
  seq: 1
}

get {
  url: {{BASE_URL}}/health
  body: none
  auth: inherit
}

settings {
  encodeUrl: true
}
```

#### Request with Body (Create Payment Intent.bru)
```
meta {
  name: Create Payment Intent
  type: http
  seq: 2
}

post {
  url: {{BASE_URL}}/api/v1/payments/intent
  body: json
  auth: inherit
}

body:json {
  {
    "amount": 1000,
    "currency": "usd",
    "customer_id": "cus_NffifDjLSRnHKk",
    "metadata": {
      "order_id": "order_12345",
      "customer_email": "test@example.com"
    }
  }
}

settings {
  encodeUrl: true
  timeout: 0
}
```

### Webhook Testing

For webhook testing with Stripe:

1. **Install Stripe CLI**
   ```bash
   # macOS
   brew install stripe/stripe-cli/stripe

   # Linux
   curl -s https://packages.stripe.com/api/gpg/key | sudo apt-key add -
   echo "deb https://packages.stripe.com/stripe-cli-debian-local/ stable main" | sudo tee -a /etc/apt/sources.list.d/stripe.list
   sudo apt-get update
   sudo apt-get install stripe
   ```

2. **Forward webhooks to local server**
   ```bash
   stripe listen --forward-to localhost:3000/webhooks/stripe
   ```

3. **Trigger test events**
   ```bash
   stripe trigger payment_intent.succeeded
   ```

### Tips

- **Run in order**: Execute health checks first, then create payment, then retrieve
- **Save responses**: Use the "Save Response" feature to debug
- **Switch environments**: Easy switching between Local and Production
- **Version control**: All changes are tracked in Git
- **Export**: Can export to other formats (OpenAPI, Postman) if needed

### Support

For Bruno documentation:
- Docs: https://docs.usebruno.com/
- GitHub: https://github.com/usebruno/bruno
- Discord: https://discord.com/invite/KKZSDAW

---

## Docker Setup

### 1. Dockerfile (Multi-stage build)

```dockerfile
# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Production stage
FROM node:20-alpine AS production

# Add non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production && \
    npm cache clean --force

# Copy built files from builder
COPY --from=builder --chown=nodejs:nodejs /app/dist ./dist

# Switch to non-root user
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the application
CMD ["node", "dist/server.js"]
```

### 2. .dockerignore

```
node_modules
dist
npm-debug.log
.env
.env.*
!.env.example
.git
.gitignore
README.md
tests
coverage
*.md
.vscode
.idea
.DS_Store
Dockerfile
docker-compose.yml
.dockerignore
```

### 3. docker-compose.yml

```yaml
version: "3.8"

services:
  stripe-service:
    build:
      context: .
      dockerfile: Dockerfile
      target: production
    container_name: stripe-service
    restart: unless-stopped
    ports:
      - "${PORT:-3000}:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - HOST=0.0.0.0
      - LOG_LEVEL=${LOG_LEVEL:-info}
      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
      - STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET}
    env_file:
      - .env
    healthcheck:
      test:
        [
          "CMD",
          "node",
          "-e",
          "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})",
        ]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 40s
    networks:
      - stripe-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

networks:
  stripe-network:
    driver: bridge
```

### 4. docker-compose.dev.yml (Development)

```yaml
version: "3.8"

services:
  stripe-service-dev:
    build:
      context: .
      dockerfile: Dockerfile.dev
    container_name: stripe-service-dev
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - PORT=3000
      - HOST=0.0.0.0
      - LOG_LEVEL=debug
    env_file:
      - .env.development
    volumes:
      - ./src:/app/src
      - ./package.json:/app/package.json
      - ./tsconfig.json:/app/tsconfig.json
      - /app/node_modules
    command: npm run dev
    networks:
      - stripe-network

networks:
  stripe-network:
    driver: bridge
```

### 5. Dockerfile.dev (Development)

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
```

### 6. Makefile (Optional - untuk kemudahan)

```makefile
.PHONY: help build up down logs clean test

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $1, $2}'

build: ## Build Docker image
	docker-compose build

up: ## Start containers
	docker-compose up -d

up-dev: ## Start development containers
	docker-compose -f docker-compose.dev.yml up

down: ## Stop containers
	docker-compose down

logs: ## View logs
	docker-compose logs -f

clean: ## Clean up containers, volumes, and images
	docker-compose down -v --rmi local

test: ## Run tests in container
	docker-compose exec stripe-service npm test

shell: ## Open shell in container
	docker-compose exec stripe-service sh

restart: ## Restart containers
	docker-compose restart

ps: ## List containers
	docker-compose ps
```

## Docker Commands

### Production

```bash
# Build image
docker-compose build

# Start service
docker-compose up -d

# View logs
docker-compose logs -f

# Stop service
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

### Development

```bash
# Start with hot reload
docker-compose -f docker-compose.dev.yml up

# With rebuild
docker-compose -f docker-compose.dev.yml up --build
```

### Using Makefile (if added)

```bash
# Show available commands
make help

# Build
make build

# Start production
make up

# Start development
make up-dev

# View logs
make logs

# Stop
make down

# Clean everything
make clean
```

### Direct Docker Commands

```bash
# Build production image
docker build -t stripe-service:latest .

# Run container
docker run -d \
  --name stripe-service \
  -p 3000:3000 \
  --env-file .env \
  stripe-service:latest

# View logs
docker logs -f stripe-service

# Stop and remove
docker stop stripe-service
docker rm stripe-service
```

## Docker Best Practices Applied

✅ **Multi-stage build** - Smaller final image size
✅ **Non-root user** - Better security
✅ **Health checks** - Container orchestration support
✅ **Layer caching** - Faster builds
✅ **Production dependencies only** - Minimal attack surface
✅ **.dockerignore** - Faster builds, smaller context
✅ **Logging configuration** - Log rotation built-in
✅ **Resource limits** - Can add CPU/memory limits if needed

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Docker Build and Push

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build Docker image
        run: docker build -t stripe-service:${{ github.sha }} .

      - name: Run tests
        run: docker run stripe-service:${{ github.sha }} npm test

      # Add push to registry steps here
```
