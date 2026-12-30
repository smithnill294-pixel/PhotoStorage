#!/bin/bash

# ShareSnap Android Build Script
# This script helps you build the Android app locally

echo "🚀 ShareSnap Android Build Script"
echo "=================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java JDK 17+ first."
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi
echo "✅ Dependencies installed"
echo ""

# Build web app
echo "🔨 Building web app..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Failed to build web app"
    exit 1
fi
echo "✅ Web app built successfully"
echo ""

# Add Android platform if not exists
if [ ! -d "android" ]; then
    echo "📱 Adding Android platform..."
    npx cap add android
    if [ $? -ne 0 ]; then
        echo "❌ Failed to add Android platform"
        exit 1
    fi
    echo "✅ Android platform added"
    echo ""
fi

# Sync Capacitor
echo "🔄 Syncing Capacitor..."
npx cap sync android
if [ $? -ne 0 ]; then
    echo "❌ Failed to sync Capacitor"
    exit 1
fi
echo "✅ Capacitor synced"
echo ""

# Make gradlew executable
if [ -f "android/gradlew" ]; then
    chmod +x android/gradlew
fi

# Build APK
echo "🏗️  Building Android APK..."
cd android

if [ "$1" = "release" ]; then
    echo "Building Release APK..."
    ./gradlew assembleRelease --no-daemon
    APK_PATH="app/build/outputs/apk/release/app-release-unsigned.apk"
else
    echo "Building Debug APK..."
    ./gradlew assembleDebug --no-daemon
    APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
fi

if [ $? -ne 0 ]; then
    echo "❌ Failed to build APK"
    exit 1
fi

cd ..

echo ""
echo "✅ Build completed successfully!"
echo ""
echo "📱 APK Location: android/$APK_PATH"
echo ""
echo "To install on your device:"
echo "  1. Enable 'Install from Unknown Sources' in your device settings"
echo "  2. Transfer the APK to your device"
echo "  3. Open the APK file to install"
echo ""
echo "To open in Android Studio:"
echo "  npm run android:open"
echo ""
