#!/bin/bash

# Exit on error
set -e

# Function to display help
usage() {
    echo "Usage: $0 [options]"
    echo ""
    echo "Options:"
    echo "  -h, --host      Remote server IP or hostname"
    echo "  -u, --user      SSH username"
    echo "  -p, --password  SSH password"
    echo "  --help          Display this help message"
    echo ""
    exit 1
}

# Parse named arguments
while [[ "$#" -gt 0 ]]; do
    case $1 in
        -h|--host) HOST_IP="$2"; shift ;;
        -u|--user) USERNAME="$2"; shift ;;
        -p|--password) PASSWORD="$2"; shift ;;
        --help) usage ;;
        *) echo "Unknown parameter passed: $1"; usage ;;
    esac
    shift
done

# Validate required parameters
if [[ -z "$HOST_IP" || -z "$USERNAME" || -z "$PASSWORD" ]]; then
    echo "❌ Error: Missing required parameters."
    usage
fi

REMOTE_PATH="/var/www/hutusi/2026"

echo "🚀 Starting deployment to $HOST_IP..."

# 1. Build the project
echo "🏗️  Building the static export..."
bun run build

# 2. Check if 'out' directory exists
if [ ! -d "out" ]; then
    echo "❌ Error: 'out' directory not found. Build failed."
    exit 1
fi

# 3. Create remote directory if it doesn't exist
echo "📁 Ensuring remote directory $REMOTE_PATH exists..."
sshpass -p "$PASSWORD" ssh -o StrictHostKeyChecking=no "$USERNAME@$HOST_IP" "mkdir -p $REMOTE_PATH"

# 4. Sync files using rsync
echo "📦 Syncing files to $REMOTE_PATH..."
sshpass -p "$PASSWORD" rsync -avz --delete -e "ssh -o StrictHostKeyChecking=no" out/ "$USERNAME@$HOST_IP:$REMOTE_PATH"

echo "✅ Deployment successful!"
echo "Visit your site at: https://hutusi.com/2026"
