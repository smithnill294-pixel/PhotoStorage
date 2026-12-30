# ShareSnap - Photo & Video Sharing App 📸🎥

A beautiful photo and video sharing app built with React + Capacitor for web and Android.

## ✨ Features

- 📱 **Cross-platform**: Web app + Android native app
- 🖼️ **Beautiful Gallery**: Masonry grid layout with smooth animations
- 📤 **Upload**: Drag & drop or click to upload photos and videos
- 🔍 **Search & Filter**: Find your media quickly
- ❤️ **Like System**: Favorite your best shots
- 🎬 **Video Support**: Play videos in full-screen lightbox
- 💾 **Local Storage**: All data stored locally in your browser
- 📲 **Android APK**: Native Android app with GitHub Actions CI/CD

## 🚀 Web App

### Development

```bash
npm install
npm run dev
```

### Build

```bash
npm run build
```

## 📱 Android App

### Prerequisites

- Node.js 24+
- Android Studio
- Java JDK 21

### Setup

```bash
# Install dependencies
npm install

# Build web app
npm run build

# Sync with Android
npm run android:build

# Open in Android Studio
npm run android:open

# Run on device/emulator
npm run android:run
```

### Build APK Manually

```bash
# Debug APK
cd android
./gradlew assembleDebug

# Release APK (unsigned; sign before distributing)
./gradlew assembleRelease
```

APK files will be in:
- Debug: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

### Signing GitHub Actions release APKs

The GitHub Actions workflow signs the release APK with a persistent keystore. Add
these repository secrets under **Settings → Secrets and variables → Actions**:

- `ANDROID_KEYSTORE_BASE64`: Base64-encoded PKCS12 keystore
- `ANDROID_KEYSTORE_PASSWORD`: Keystore password
- `ANDROID_KEY_ALIAS`: Key alias
- `ANDROID_KEY_PASSWORD`: Key password

Keep a secure backup of the keystore and passwords. Android updates must be signed
with the same key; losing it means users must uninstall the app before installing
a build signed with a replacement key. Never commit the keystore or passwords.

## 🔄 GitHub Actions CI/CD

### Automatic Builds

The app automatically builds on:
- **Push to main/master**: Creates debug and release APKs
- **Pull requests**: Validates builds
- **Tags (v*)**: Creates GitHub releases with APK files

### Manual Trigger

You can manually trigger builds from the Actions tab in GitHub.

### Release Process

1. Create a new tag:
```bash
git tag v1.0.0
git push origin v1.0.0
```

2. GitHub Actions will automatically:
   - Build the web app
   - Build Android APKs
   - Create a GitHub release
   - Upload APK files to the release

### Download APKs

- **From GitHub Releases**: Go to Releases page and download APK
- **From Actions**: Go to Actions tab → Select workflow run → Download artifacts

## 📋 Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Mobile**: Capacitor
- **Build Tool**: Vite
- **CI/CD**: GitHub Actions

## 🎨 Features

### Web App
- Responsive masonry gallery
- Drag & drop upload
- Lightbox viewer with keyboard navigation
- Search and filter functionality
- Like/favorite system
- Local storage persistence

### Android App
- Native Android wrapper
- Splash screen
- Status bar customization
- Offline support
- Full-screen media viewing

## 📦 Project Structure

```
├── .github/
│   └── workflows/
│       └── build-android.yml    # CI/CD pipeline
├── android/                      # Android native project (auto-generated)
├── src/
│   ├── App.tsx                  # Main app component
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles
├── capacitor.config.ts          # Capacitor configuration
├── package.json
└── README.md
```

## 🛠️ Configuration

### Capacitor Config (capacitor.config.ts)

```typescript
{
  appId: 'com.sharesnap.app',
  appName: 'ShareSnap',
  webDir: 'dist',
  // ... more config
}
```

### Change App ID

To change the package name:
1. Update `appId` in `capacitor.config.ts`
2. Update `applicationId` in `android/app/build.gradle`
3. Run `npm run android:build`

## 📝 License

MIT License - feel free to use this project for your own purposes!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using React + Capacitor
