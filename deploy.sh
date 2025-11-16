#!/bin/bash

# Deploy updated blog files to Synology
# Usage: ./deploy.sh

# Configuration - UPDATE THESE
SYNOLOGY_USER="santkvai384"
SYNOLOGY_IP="192.168.1.157"
REMOTE_PATH="/volume1/docker/blog"  # Adjust to your path

echo "🚀 Deploying blog updates to Synology..."

# Copy files
echo "📦 Copying files..."
scp css/feedback.css ${SYNOLOGY_USER}@${SYNOLOGY_IP}:${REMOTE_PATH}/css/
scp js/feedback.js ${SYNOLOGY_USER}@${SYNOLOGY_IP}:${REMOTE_PATH}/js/
scp js/comments.js ${SYNOLOGY_USER}@${SYNOLOGY_IP}:${REMOTE_PATH}/js/
scp js/main.js ${SYNOLOGY_USER}@${SYNOLOGY_IP}:${REMOTE_PATH}/js/
scp server.py ${SYNOLOGY_USER}@${SYNOLOGY_IP}:${REMOTE_PATH}/
scp admin-comments.html ${SYNOLOGY_USER}@${SYNOLOGY_IP}:${REMOTE_PATH}/

echo "🔄 Restarting Docker container..."
ssh ${SYNOLOGY_USER}@${SYNOLOGY_IP} "cd ${REMOTE_PATH} && docker-compose restart"

echo "✅ Deployment complete!"
echo "🌐 Clear your browser cache (Cmd+Shift+R) to see changes"
