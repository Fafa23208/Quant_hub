#!/bin/bash

echo "🚀 Starting QC Modules Hub initialization..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Start the services
echo "📦 Starting Docker services..."
docker-compose up -d --build

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
sleep 10

# Run database migrations
echo "🗃️ Running database migrations..."
docker-compose exec web npx prisma migrate deploy

# Seed the database
echo "🌱 Seeding database..."
docker-compose exec web npx prisma db seed

echo "✅ Initialization complete!"
echo ""
echo "🌐 Application is running at: http://localhost:3000"
echo "👤 Admin login: admin@example.com / ChangeMe123!"
echo "👤 Test user: user1@example.com / password123"
echo ""
echo "📚 To view logs: docker-compose logs -f"
echo "🛑 To stop: docker-compose down"