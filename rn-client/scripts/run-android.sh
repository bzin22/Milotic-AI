#!/bin/bash

# Complete Android Development Workflow
# This script does everything: emulator, port forwarding, expo server, and connection

echo "🚀 Starting complete Android development workflow..."

# Run setup script
"$(dirname "$0")/dev-android.sh" "auto"

# Start Expo dev server in background to let it initialize
echo "🔧 Starting Expo dev server..."
npx expo start --clear > /tmp/expo-startup.log 2>&1 &
EXPO_PID=$!

# Wait for Expo dev server to be ready
echo "⏳ Waiting for dev server to start..."
sleep 10

# Connect Expo Go to the dev server
echo "📲 Connecting Expo Go to dev server..."
adb shell am start -a android.intent.action.VIEW -d "exp://127.0.0.1:8081" 2>/dev/null

# Kill the background Expo and restart it in foreground
kill $EXPO_PID 2>/dev/null
wait $EXPO_PID 2>/dev/null

echo ""
echo "✨ Your app should be loading! Starting Expo CLI..."
echo ""

# Start Expo in foreground so you can interact with it
npx expo start

