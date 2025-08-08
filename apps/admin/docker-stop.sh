#!/bin/bash

# SalonX Admin Portal - Docker Stop Script
# Gracefully stop the persistent local server

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🛑 Stopping SalonX Admin Portal...${NC}"
echo "=================================="

# Check if containers are running
if [ "$(docker-compose ps -q)" ]; then
    echo -e "${BLUE}📊 Current container status:${NC}"
    docker-compose ps
    echo ""
    
    echo -e "${YELLOW}⏳ Stopping containers gracefully...${NC}"
    docker-compose stop
    
    echo -e "${YELLOW}🧹 Removing containers...${NC}"
    docker-compose down
    
    echo -e "${GREEN}✅ SalonX Admin Portal stopped successfully${NC}"
else
    echo -e "${YELLOW}ℹ️  No running containers found${NC}"
fi

echo ""
echo -e "${BLUE}🔧 Available commands:${NC}"
echo -e "${BLUE}🚀 To start: ./docker-start.sh${NC}"
echo -e "${BLUE}🔄 To restart: ./docker-restart.sh${NC}"
echo -e "${BLUE}🏗️  To rebuild: ./docker-rebuild.sh${NC}"