#!/bin/bash

# React Native Android Development Script
# This script handles emulator setup and port forwarding for Expo Go

echo "🚀 Starting Android development environment..."

# Check if emulator is running
if ! adb devices | grep -q "emulator"; then
    echo "📱 Starting Android emulator..."
    emulator -avd Pixel_7_API_34 &
    
    echo "⏳ Waiting for emulator to boot..."
    adb wait-for-device
    sleep 5  # Extra time for full boot
else
    echo "✅ Emulator already running"
fi

# Set up port forwarding for Expo dev server
echo "🔗 Setting up port forwarding..."
adb reverse tcp:8081 tcp:8081

# If running standalone (not followed by expo start), provide instructions
if [ -z "$1" ]; then
    # Open Expo Go
    echo "📲 Opening Expo Go..."
    adb shell am start -n host.exp.exponent/.experience.HomeActivity 2>/dev/null || true
    
    echo "✨ Setup complete! Now run: pnpm start"
    echo "   Then press 'a' in the terminal or scan the QR code from Expo Go"
else
    # Running as part of full android workflow
    echo "📲 Will connect to Expo Go after server starts..."
fi

