# 🚀 Start Here - Local Development

## ⚠️ Important: Start Docker Desktop First!

Before running anything, **you must start Docker Desktop** on Windows.

1. Open Docker Desktop application
2. Wait until it shows "Docker Desktop is running" 
3. You should see the Docker whale icon in your system tray

## Quick Start (Once Docker is Running)

### Option 1: Automated Setup Script

```powershell
.\setup-local.ps1
```

This script will:
- ✅ Check Docker is running
- ✅ Start all Docker services (PostgreSQL, Redis, etc.)
- ✅ Create .env file
- ✅ Run database migrations
- ✅ Seed the database with sample data

### Option 2: Manual Setup

#### Step 1: Start Docker Services

```powershell
docker-compose up -d
```

Wait 30 seconds for services to start.

#### Step 2: Create .env File

Create a `.env` file in the root directory with:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/littlebigstore
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRES_IN=7d
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WEB_URL=http://localhost:3000
NODE_ENV=development
PORT=3001
```

#### Step 3: Run Migrations

```powershell
cd services/api-gateway
npm run migrate
```

#### Step 4: Seed Database

```powershell
cd ..\..\tools\scripts
npm run seed
```

## Start Development Servers

### Terminal 1: Backend API

```powershell
cd services/api-gateway
npm run dev
```

Backend runs on: **http://localhost:3001**

### Terminal 2: Frontend

```powershell
cd apps/web-next
npm run dev
```

Frontend runs on: **http://localhost:3000**

## Verify Everything Works

1. Open http://localhost:3000 - You should see the homepage
2. Open http://localhost:3001/health - Should return `{"status":"ok"}`
3. Check Docker containers: `docker ps` - Should show 4 containers running

## Troubleshooting

### "Docker Desktop is not running"
- Start Docker Desktop application
- Wait for it to fully start (whale icon in system tray)

### "Cannot connect to database"
- Wait longer for PostgreSQL to start (can take 30-60 seconds)
- Check: `docker ps` - PostgreSQL container should be running
- Check: `docker logs littlebigstore-postgres` for errors

### "Port already in use"
- Stop other services using ports 3000, 3001, 5432, 6379
- Or change ports in `docker-compose.yml` and `.env`

### Migration errors
- Make sure PostgreSQL is fully started: `docker logs littlebigstore-postgres`
- Verify DATABASE_URL in `.env` is correct

## What's Running?

After setup, you'll have:

- **PostgreSQL** - Database (port 5432)
- **Redis** - Cache (port 6379)  
- **Elasticsearch** - Search (port 9200)
- **MinIO** - S3-compatible storage (ports 9000, 9001)
- **Backend API** - Node.js/Express (port 3001)
- **Frontend** - Next.js (port 3000)

## Next Steps

- Browse products at http://localhost:3000
- Test API at http://localhost:3001/health
- Read API docs: `docs/api/README.md`
- Read deployment guide: `docs/deployment/README.md`

