#!/bin/bash

# SalonX Admin Portal - Docker Management Script
# Start persistent local server with health monitoring

set -e

echo "🚀 Starting SalonX Admin Portal Docker Server..."
echo "================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Create docker volumes directory if it doesn't exist
if [ ! -d "docker-volumes" ]; then
    echo -e "${BLUE}📁 Creating Docker volumes directory...${NC}"
    mkdir -p docker-volumes/cache
    mkdir -p docker-volumes/static
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker Desktop.${NC}"
    exit 1
fi

# Stop any existing container
echo -e "${YELLOW}🛑 Stopping any existing containers...${NC}"
docker-compose down --remove-orphans 2>/dev/null || true

# Build and start the container
echo -e "${BLUE}🏗️  Building and starting SalonX Admin Portal...${NC}"
docker-compose up -d --build

# Wait for container to be healthy
echo -e "${YELLOW}⏳ Waiting for server to be ready...${NC}"
sleep 10

# Check health
MAX_ATTEMPTS=12
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ SalonX Admin Portal is running successfully!${NC}"
        echo -e "${GREEN}🌐 Access at: http://localhost:3000${NC}"
        echo ""
        echo -e "${BLUE}📊 Container Status:${NC}"
        docker-compose ps
        echo ""
        echo -e "${BLUE}📝 To view logs: docker-compose logs -f admin${NC}"
        echo -e "${BLUE}🛑 To stop: ./docker-stop.sh${NC}"
        echo -e "${BLUE}🔄 To restart: ./docker-restart.sh${NC}"
        exit 0
    fi
    
    ATTEMPT=$((ATTEMPT + 1))
    echo -e "${YELLOW}⏳ Health check attempt $ATTEMPT/$MAX_ATTEMPTS...${NC}"
    sleep 5
done

# If we get here, the server failed to start
echo -e "${RED}❌ Server failed to start properly${NC}"
echo -e "${YELLOW}📋 Container logs:${NC}"
docker-compose logs admin
echo -e "${YELLOW}📊 Container status:${NC}"
docker-compose ps
exit 1