# Quick Start Guide - Local Development

## Prerequisites

1. **Docker Desktop** - Must be running
2. **Node.js 18+** - ✅ Installed
3. **npm** - ✅ Installed

## Step-by-Step Setup

### 1. Start Docker Desktop

Make sure Docker Desktop is running on your Windows machine. You should see the Docker icon in your system tray.

### 2. Start Docker Services

```powershell
docker-compose up -d
```

This will start:
- PostgreSQL (port 5432)
- Redis (port 6379)
- Elasticsearch (port 9200)
- MinIO (S3-compatible storage, ports 9000, 9001)

Wait about 30 seconds for services to be ready.

### 3. Set Up Database

```powershell
cd services/api-gateway
npm run migrate
```

This creates all database tables.

### 4. Seed Database

```powershell
cd ..\..\tools\scripts
npm install
npm run seed
```

This adds sample products, categories, and pincode data.

### 5. Start Backend API

Open a new terminal:

```powershell
cd services/api-gateway
npm run dev
```

Backend will run on: http://localhost:3001

### 6. Start Frontend

Open another new terminal:

```powershell
cd apps/web-next
npm run dev
```

Frontend will run on: http://localhost:3000

## Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **Elasticsearch**: http://localhost:9200
- **MinIO Console**: http://localhost:9001 (admin/minioadmin)

## Testing the Setup

1. Open http://localhost:3000 in your browser
2. You should see the homepage with categories and products
3. Check API health: http://localhost:3001/health

## Troubleshooting

### Docker not starting
- Make sure Docker Desktop is installed and running
- Check Windows WSL 2 is enabled (if using WSL backend)

### Database connection errors
- Wait a bit longer for PostgreSQL to start (can take 30-60 seconds)
- Check Docker containers are running: `docker ps`

### Port already in use
- Stop other services using ports 3000, 3001, 5432, 6379
- Or change ports in docker-compose.yml and .env

### Migration errors
- Make sure PostgreSQL container is fully started
- Check DATABASE_URL in .env is correct

## Next Steps

- Browse products at http://localhost:3000
- Test API endpoints using Postman or curl
- Check admin panel (when implemented)
- Review API docs at `docs/api/README.md`

