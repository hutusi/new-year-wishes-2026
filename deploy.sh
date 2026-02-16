#!/bin/bash

# Exit on error
set -e

echo "🚀 Starting Static Export process..."

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build the application
echo "🏗️ Exporting static files..."
bun run build

echo "✅ Export complete! Your files are in the 'out' directory."
echo ""
echo "To deploy:"
echo "1. Copy the 'out' folder to your Linux server (e.g., /var/www/cny-web/out)"
echo "2. Use the provided nginx.conf to serve the static files."
