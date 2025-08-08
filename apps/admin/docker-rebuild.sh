#!/bin/bash

# SalonX Admin Portal - Docker Rebuild Script
# Rebuild and restart when code changes

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🏗️  Rebuilding SalonX Admin Portal...${NC}"
echo "====================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker Desktop.${NC}"
    exit 1
fi

echo -e "${YELLOW}🛑 Stopping current containers...${NC}"
docker-compose down 2>/dev/null || true

echo -e "${YELLOW}🧹 Cleaning up old images...${NC}"
docker-compose down --rmi local 2>/dev/null || true

echo -e "${YELLOW}🔨 Building fresh image...${NC}"
docker-compose build --no-cache

echo -e "${YELLOW}🚀 Starting with new build...${NC}"
docker-compose up -d

# Wait for container to be ready
echo -e "${YELLOW}⏳ Waiting for server to be ready...${NC}"
sleep 15

# Check health
MAX_ATTEMPTS=10
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ SalonX Admin Portal rebuilt successfully!${NC}"
        echo -e "${GREEN}🌐 Access at: http://localhost:3000${NC}"
        echo ""
        echo -e "${BLUE}📊 New build status:${NC}"
        docker-compose ps
        echo ""
        echo -e "${BLUE}📋 To view logs: docker-compose logs -f admin${NC}"
        exit 0
    fi
    
    ATTEMPT=$((ATTEMPT + 1))
    echo -e "${YELLOW}⏳ Health check attempt $ATTEMPT/$MAX_ATTEMPTS...${NC}"
    sleep 5
done

# If we get here, rebuild failed
echo -e "${RED}❌ Rebuild failed${NC}"
echo -e "${YELLOW}📋 Build logs:${NC}"
docker-compose logs admin
echo -e "${YELLOW}📊 Container status:${NC}"
docker-compose ps
exit 1