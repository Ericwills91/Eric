#!/bin/bash

# Restaurant POS System Setup Script
# This script automates the setup process for both backend and frontend

echo "╔══════════════════════════════════════════════╗"
echo "║   🍽️  Restaurant POS System Setup           ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Node.js is installed
print_info "Checking prerequisites..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi
print_success "Node.js $(node --version) found"

# Check if MongoDB is running
if ! pgrep -x mongod > /dev/null; then
    print_warning "MongoDB is not running. Please start MongoDB before continuing."
    read -p "Press Enter after starting MongoDB..."
fi

# Backend Setup
echo ""
print_info "Setting up Backend..."
cd backend

# Install backend dependencies
print_info "Installing backend dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_success "Backend dependencies installed"
else
    print_error "Failed to install backend dependencies"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_info "Creating .env file..."
    cp .env.example .env
    print_success ".env file created"
    print_warning "Please update .env file with your MongoDB URI and JWT secret"
else
    print_info ".env file already exists"
fi

# Seed the database
print_info "Do you want to seed the database with sample data? (y/n)"
read -p "" seed_choice
if [ "$seed_choice" = "y" ] || [ "$seed_choice" = "Y" ]; then
    print_info "Seeding database..."
    node seedData.js
    if [ $? -eq 0 ]; then
        print_success "Database seeded successfully"
    else
        print_error "Failed to seed database"
    fi
fi

cd ..

# Frontend Setup
echo ""
print_info "Setting up Frontend..."
cd frontend

# Install frontend dependencies
print_info "Installing frontend dependencies..."
npm install
if [ $? -eq 0 ]; then
    print_success "Frontend dependencies installed"
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi

cd ..

# Setup complete
echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   ✅ Setup Complete!                         ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
print_success "Setup completed successfully!"
echo ""
echo "📝 Next Steps:"
echo ""
echo "1. Start the backend server:"
echo "   cd backend && npm run dev"
echo ""
echo "2. In a new terminal, start the frontend:"
echo "   cd frontend && npm run dev"
echo ""
echo "3. Access the application:"
echo "   - Frontend: http://localhost:3000"
echo "   - Backend API: http://localhost:5000"
echo ""
echo "4. Login credentials:"
echo "   - Admin:   admin@restaurant.com / admin123"
echo "   - Waiter:  waiter@restaurant.com / waiter123"
echo "   - Kitchen: kitchen@restaurant.com / kitchen123"
echo ""
echo "📖 For more information, see README.md"
echo ""
