#!/bin/bash

# SalonX Admin Portal - Docker Restart Script
# Quickly restart the persistent local server

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔄 Restarting SalonX Admin Portal...${NC}"
echo "===================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker Desktop.${NC}"
    exit 1
fi

echo -e "${YELLOW}🛑 Stopping current containers...${NC}"
docker-compose down 2>/dev/null || true

echo -e "${YELLOW}🚀 Starting containers...${NC}"
docker-compose up -d

# Wait for container to be ready
echo -e "${YELLOW}⏳ Waiting for server to be ready...${NC}"
sleep 10

# Check health
MAX_ATTEMPTS=8
ATTEMPT=0
while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ SalonX Admin Portal restarted successfully!${NC}"
        echo -e "${GREEN}🌐 Access at: http://localhost:3000${NC}"
        echo ""
        docker-compose ps
        exit 0
    fi
    
    ATTEMPT=$((ATTEMPT + 1))
    echo -e "${YELLOW}⏳ Health check attempt $ATTEMPT/$MAX_ATTEMPTS...${NC}"
    sleep 5
done

# If we get here, restart failed
echo -e "${RED}❌ Restart failed${NC}"
echo -e "${YELLOW}📋 Container logs:${NC}"
docker-compose logs admin
exit 1