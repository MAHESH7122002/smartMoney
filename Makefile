ma.PHONY: help dev build test lint clean docker-up docker-down install

# Default target
help:
	@echo "Smart Money Assistant - Available Commands"
	@echo "==========================================="
	@echo "make install      - Install all dependencies"
	@echo "make dev          - Start all services in development mode"
	@echo "make build        - Build all packages and apps"
	@echo "make test         - Run all tests"
	@echo "make lint         - Lint all code"
	@echo "make clean        - Clean all build artifacts and node_modules"
	@echo "make docker-up    - Start Docker services (MongoDB, Redis)"
	@echo "make docker-down  - Stop Docker services"
	@echo "make type-check   - Run TypeScript type checking"

# Install dependencies
install:
	@echo "Installing dependencies with pnpm..."
	pnpm install

# Start all services in development mode
dev:
	@echo "Starting all services in development mode..."
	pnpm dev

# Build all packages and apps
build:
	@echo "Building all packages and apps..."
	pnpm build

# Run all tests
test:
	@echo "Running all tests..."
	pnpm test

# Lint all code
lint:
	@echo "Linting all code..."
	pnpm lint

# Type check all TypeScript code
type-check:
	@echo "Type checking all TypeScript code..."
	pnpm type-check

# Clean all build artifacts and node_modules
clean:
	@echo "Cleaning all build artifacts and node_modules..."
	pnpm clean

# Start Docker services
docker-up:
	@echo "Starting Docker services (MongoDB, Redis)..."
	docker-compose up -d

# Stop Docker services
docker-down:
	@echo "Stopping Docker services..."
	docker-compose down

# Start only the backend API
dev-api:
	@echo "Starting backend API..."
	pnpm --filter api dev

# Start only the mobile app
dev-mobile:
	@echo "Starting mobile app..."
	pnpm --filter mobile dev

# Start only the insights service
dev-insights:
	@echo "Starting insights service..."
	pnpm --filter insights-service dev

# Run tests with coverage
test-coverage:
	@echo "Running tests with coverage..."
	pnpm test -- --coverage

# Format all code
format:
	@echo "Formatting all code..."
	pnpm format
