# LittleBigStore - Baby & Kids E-commerce Platform

A production-ready online marketplace for baby & kids products, built with modern technologies and best practices.

## 🏗️ Architecture

- **Frontend Web**: Next.js 14 (App Router) + React + Tailwind CSS
- **Mobile Apps**: React Native (iOS & Android)
- **Backend API**: Node.js + Express + TypeScript
- **Database**: PostgreSQL + Redis (cache)
- **Search**: Elasticsearch/OpenSearch
- **Storage**: S3-compatible storage + CDN
- **Payments**: Razorpay/Stripe integration
- **Infrastructure**: Docker + Kubernetes + Terraform

## 📁 Project Structure

```
/apps
  /web-next          # Next.js frontend application
  /mobile            # React Native mobile app
  /admin             # Admin dashboard (Next.js)
/services
  /api-gateway       # API Gateway service
  /products-service  # Product catalog service
  /orders-service    # Order management service
  /auth-service      # Authentication service
  /search-indexer    # Search indexing service
  /payment-service   # Payment processing service
/tools
  /scripts           # Utility scripts (seed, CSV import)
/infra
  /terraform         # Infrastructure as Code
  /k8s               # Kubernetes manifests
  /docker            # Docker configurations
/tests
  /e2e               # End-to-end tests
  /integration       # Integration tests
/docs
  /api               # API documentation
  /deployment        # Deployment guides
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Docker and Docker Compose
- PostgreSQL 14+
- Redis 7+
- Elasticsearch 8+ (optional for local dev)

### Local Development Setup

1. **Clone and install dependencies:**
```bash
git clone <repo-url>
cd "clothes site"
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start services with Docker Compose:**
```bash
docker-compose up -d
```

4. **Run database migrations:**
```bash
cd services/api-gateway
npm run migrate
```

5. **Seed the database:**
```bash
cd tools/scripts
npm run seed
```

6. **Start development servers:**
```bash
# Backend API
cd services/api-gateway
npm run dev

# Frontend Web
cd apps/web-next
npm run dev

# Admin Panel
cd apps/admin
npm run dev
```

## 📚 Documentation

- [API Documentation](./docs/api/README.md)
- [Deployment Guide](./docs/deployment/README.md)
- [Development Guide](./docs/development.md)
- [Architecture Overview](./docs/architecture.md)

## 🧪 Testing

```bash
# Run all tests
npm test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e
```

## 🚢 Deployment

See [Deployment Guide](./docs/deployment/README.md) for detailed instructions.

### Quick Deploy to AWS

```bash
cd infra/terraform
terraform init
terraform plan
terraform apply
```

## 🔐 Security

- PCI-DSS compliance via hosted payment pages
- JWT-based authentication
- Rate limiting on all endpoints
- Input validation and sanitization
- Secure storage of PII
- GDPR/India privacy compliance

## 📊 Features

- ✅ Product catalog with categories and filters
- ✅ Advanced search with autosuggest
- ✅ Shopping cart and checkout
- ✅ Multiple payment methods (Cards, UPI, Netbanking, EMI, COD)
- ✅ Pincode-based availability and delivery estimates
- ✅ User accounts with personalization (child DOB/gender)
- ✅ Wishlist and shortlist
- ✅ Order management and tracking
- ✅ Admin panel for product/order management
- ✅ Mobile apps (iOS & Android)
- ✅ Loyalty program and coupons
- ✅ Product reviews and Q&A
- ✅ Blog and parenting content
- ✅ Subscriptions for recurring essentials

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Please read CONTRIBUTING.md for details on our code of conduct and the process for submitting pull requests.

