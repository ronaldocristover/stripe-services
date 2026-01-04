# Stripe Service

A production-ready Fastify service for handling Stripe payments and webhooks.

## 🚀 Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Fastify 4.x
- **Language**: TypeScript 5.x
- **Payment**: Stripe SDK 14.x
- **Validation**: Zod
- **Logging**: Pino
- **Testing**: Vitest
- **Containerization**: Docker

## 📋 Prerequisites

- Node.js 20 or higher
- npm or yarn
- Stripe account (for API keys)

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and add your Stripe keys:

```bash
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### 3. Start Development Server

```bash
npm run dev
```

Server runs on `http://localhost:3000`

### 4. Test the API

```bash
# Health check
curl http://localhost:3000/health

# Create a payment intent
curl -X POST http://localhost:3000/api/v1/payments/intent \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1000,
    "currency": "usd",
    "customer_id": "cus_example123"
  }'
```

## 🐳 Docker

### Build and Run with Docker Compose

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Build Image Only

```bash
docker build -t stripe-service .
docker run -p 3000:3000 --env-file .env stripe-service
```

## 📚 API Endpoints

### Health Checks

- `GET /health` - Service health check
- `GET /ready` - Readiness check (tests Stripe connectivity)

### Payments

- `POST /api/v1/payments/intent` - Create a payment intent
- `GET /api/v1/payments/intent/:id` - Retrieve a payment intent

### Webhooks

- `POST /webhooks/stripe` - Stripe webhook handler

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm test -- --watch
```

## 🛠️ Development Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
```

## 📖 API Documentation

This project includes Bruno API collections for testing and documentation.

See [api-doc/README.md](api-doc/README.md) for details.

**Quick Start with Bruno:**

1. Download Bruno: https://www.usebruno.com/download/
2. Import folder: `api-doc/stripe-service/`
3. Select "Local" environment
4. Start making requests!

## 🏗️ Project Structure

```
stripe-service/
├── src/
│   ├── config/           # Configuration and env validation
│   ├── plugins/          # Fastify plugins (Stripe, CORS, etc.)
│   ├── routes/           # API routes (health, payments, webhooks)
│   ├── services/         # Business logic
│   ├── types/            # TypeScript type definitions
│   ├── app.ts            # Fastify app setup
│   └── server.ts         # Server entry point
├── api-doc/              # Bruno API collections
├── tests/                # Unit and integration tests
├── .env.example          # Example environment variables
├── Dockerfile            # Production Docker image
└── docker-compose.yml    # Docker Compose configuration
```

## 🔧 Environment Variables

| Variable                | Required | Default     | Description                               |
| ----------------------- | -------- | ----------- | ----------------------------------------- |
| `NODE_ENV`              | No       | development | Environment (development/production/test) |
| `PORT`                  | No       | 3000        | Server port                               |
| `HOST`                  | No       | 0.0.0.0     | Server host                               |
| `LOG_LEVEL`             | No       | info        | Logging level                             |
| `STRIPE_SECRET_KEY`     | **Yes**  | -           | Stripe API secret key                     |
| `STRIPE_WEBHOOK_SECRET` | **Yes**  | -           | Stripe webhook signing secret             |
| `API_KEY`               | No       | -           | Optional API key for authentication       |

## 🔒 Security Features

- ✅ Environment variable validation with Zod
- ✅ Security headers with Helmet
- ✅ CORS configuration
- ✅ Stripe webhook signature verification
- ✅ Structured logging with Pino
- ✅ Non-root Docker user
- ✅ Health checks for orchestration

## 🌐 Production Considerations

- ✅ Environment-based CORS configuration
- ✅ Structured logging for monitoring
- ✅ Centralized error handling
- ✅ Health check endpoints
- ✅ Docker containerization
- ✅ TypeScript for type safety
- ✅ API documentation with Bruno

## 📝 To-Do Checklist

Before deploying to production:

- [ ] Update Stripe API keys with production values
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS origins for your domain
- [ ] Set up webhook endpoints in Stripe Dashboard
- [ ] Add rate limiting (use `@fastify/rate-limit`)
- [ ] Configure monitoring and alerts
- [ ] Set up log aggregation (e.g., ELK, Datadog)
- [ ] Add authentication/authorization if needed
- [ ] Configure HTTPS/TLS
- [ ] Set up database for persistent storage (if needed)
- [ ] Implement API key authentication
- [ ] Add request/response compression
- [ ] Configure backup strategy
- [ ] Set up CI/CD pipeline

## 🐛 Troubleshooting

### Build Errors

**Stripe API Errors**

- Verify your `STRIPE_SECRET_KEY` is correct
- Check Stripe Dashboard for API status

### Docker Issues

**Container exits immediately**

- Check logs: `docker-compose logs`
- Verify environment variables are set
- Ensure Stripe API keys are valid

**Port already in use**

- Change PORT in `.env` or `docker-compose.yml`
- Kill process using port 3000: `lsof -ti:3000 | xargs kill`

## 📄 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📞 Support

- Stripe Docs: https://stripe.com/docs
- Fastify Docs: https://fastify.dev
- Bruno Docs: https://docs.usebruno.com/

---

**Built with ❤️ using Fastify and Stripe**
