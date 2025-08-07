#!/bin/bash

echo "🚀 Setting up Vehicle Registration System..."

# Check if MongoDB is installed
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB is not installed. Please install MongoDB first."
    echo "For Ubuntu/Debian: sudo apt-get install mongodb"
    echo "For macOS: brew install mongodb-community"
    exit 1
fi

# Start MongoDB service
echo "📦 Starting MongoDB service..."
if command -v systemctl &> /dev/null; then
    sudo systemctl start mongod
    sudo systemctl enable mongod
elif command -v brew &> /dev/null; then
    brew services start mongodb-community
else
    echo "⚠️  Please start MongoDB manually"
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm run install-all
fi

echo "✅ Setup complete!"
echo ""
echo "🎯 To start the application:"
echo "   npm run dev"
echo ""
echo "🌐 The application will be available at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "👤 To create an admin account:"
echo "   1. Go to http://localhost:3000/register"
echo "   2. Fill the form and select 'Admin' as role"
echo "   3. Login with admin credentials"
