#!/bin/bash

echo "🚀 LittleBigStore - Quick Start Script"
echo "======================================="

# Check prerequisites
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed. Aborting." >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed. Aborting." >&2; exit 1; }

# Start Docker services
echo "📦 Starting Docker services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Install dependencies
echo "📥 Installing dependencies..."
npm install

# Set up database
echo "🗄️  Setting up database..."
cd services/api-gateway
npm install
npm run migrate

# Seed database
echo "🌱 Seeding database..."
cd ../../tools/scripts
npm install
npm run seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start development:"
echo "  Backend:  cd services/api-gateway && npm run dev"
echo "  Frontend: cd apps/web-next && npm run dev"
echo ""
echo "Services running on:"
echo "  API:      http://localhost:3001"
echo "  Frontend: http://localhost:3000"
echo "  Postgres: localhost:5432"
echo "  Redis:    localhost:6379"
echo "  Elasticsearch: localhost:9200"
echo ""

