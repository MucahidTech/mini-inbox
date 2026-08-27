#!/usr/bin/env bash
set -e

echo "🚀 Setting up Mini Inbox environment..."

# Start PostgreSQL database
echo "📦 Starting Docker container for PostgreSQL..."
docker compose up -d

# Wait for Postgres to be ready
echo "⏳ Waiting for database to be ready..."
sleep 3

# Setup Backend Environment
if [ ! -f backend/.env ]; then
  echo "📝 Creating backend/.env from .env.example..."
  cp backend/.env.example backend/.env
fi

# Run Database Migrations and Seed
echo "🔄 Running database migrations and seeds..."
cd backend
npm install
npx prisma migrate dev --name init
npm run seed || true

echo "✅ Setup complete! You can now run the dev servers."

echo ""
echo "Next steps:"
echo "  1. Start backend:  cd backend && npm run start:dev"
echo "  2. Start frontend: cd frontend && npm run dev"
echo "  3. Open http://localhost:3001"