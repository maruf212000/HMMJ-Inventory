# HMMJ Store — Billing & Real-Time Inventory System

A high-performance, mobile application tailored for the **Halai Memon Moti Jamat (HMMJ) Education Committee**. This app is designed for fast-paced checkout lanes during community stationery fairs, combining a rapid grid-based POS terminal with real-time stock reconciliation and offline-first capabilities.

---

## 🚀 Key Features

### 🛒 Counter Members (POS Billing Flow)
* **Multi-Counter Session Lock:** Prevents active billing on the same counter lane from multiple devices simultaneously. Safe area monitors auto-detect session lockouts and release states.
* **Grid-Based POS Terminal:** Responsive layout showcasing product photos with instant quick-add buttons (`+1`, `+5`, `+10`).
* **Real-Time Stock Safeguard:** Buttons dynamically disable in real-time as the item's cart count reaches available stock limits.
* **Offline Checkout Resilience:** Stores all records locally when internet connection is lost, automatically queuing transactions to Firestore as soon as connection is restored.

### 🛡️ Admin Dashboard & Management
* **Live Sales Analytics:** Instantly view total revenue generated, total community savings, and active lanes.
* **Counter Control Center:** Lock, unlock, clear, or create/remove counter lanes in real-time.
* **Product Catalog Editor:** Create new items, adjust pricing, replenish stock quantities, and edit existing details via an in-place editing dialog.
* **User Management:** Create, manage, and delete counter member credentials (PIN/ID).

---

## 🛠️ Tech Stack
* **Framework:** React Native / Expo (Expo Router v3)
* **Design System:** Material Design 3 (React Native Paper) & Custom Vanilla CSS Tokens
* **Database & Auth:** Firebase Cloud Firestore (with Offline Persistence) & Firebase Authentication
* **Language:** TypeScript (Strict Type Safety)

---

## 📦 Installation & Configuration

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [Expo Go](https://expo.dev/go) app (for local testing) or Android Studio / Xcode (for native compilation)

### 1. Clone & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/your-username/HMMJ-Inventory.git
cd HMMJ-Inventory

# Install dependencies
npm install
```

### 2. Configure Firebase Credentials
Place your Firebase project config files in the project root:
* **Android:** Download `google-services.json` from the Firebase Console and save it to the root directory `./google-services.json`.
* **iOS:** Download `GoogleService-Info.plist` and save it to the root directory `./GoogleService-Info.plist`.

*Ensure the package name in `app.json` (`com.hmmj.store`) matches the package name defined in your Firebase console.*

---

## 💻 Running the App Locally

Start the Expo developer tools:
```bash
npx expo start
```

* **Android:** Press `a` or scan the QR code using your Android device running Expo Go.
* **iOS:** Press `i` to open in the simulator, or scan the QR code using the iOS camera.

For native local testing (prebuilding the native code):
```bash
# Run on local Android emulator/device
npx expo run:android

# Run on local iOS simulator/device
npx expo run:ios
```

---

## 🏗️ Production Build Guide

This project is configured for **native build assembly** without relying on EAS cloud tools.

### 🤖 Generating Android Release APK
To generate a standalone release APK for direct sideloading or sharing:

1. Ensure your Firebase configuration (`google-services.json`) is in the root directory.
2. Run the Gradle build task from the native Android folder:
```bash
# Clean and assemble release binary
cd android
./gradlew assembleRelease
```
3. Once completed, the production-ready APK will be located at:
   `android/app/build/outputs/apk/release/app-release.apk`

### 🍎 Building for iOS (Xcode)
To compile an Ad-Hoc / Development IPA or compile to a device:
1. Ensure the Expo prebuild has run and generated the `./ios` workspace directory.
2. Open the Xcode Workspace:
```bash
open ios/HMMJInventory.xcworkspace
```
3. Select your signing team in the **Signing & Capabilities** tab.
4. Product -> **Archive** inside Xcode to distribute.

---

## 📂 Project Architecture

```
├── app/                       # Expo Router application screens
│   ├── (admin)/               # Admin management features
│   ├── (auth)/                # ID/PIN verification flow
│   └── (counter)/             # Checkout pos and counter views
├── src/
│   ├── components/            # Reusable UI elements (CartBar, ProductCard)
│   ├── contexts/              # Global contexts (Auth, Cart, Counter status)
│   ├── services/              # Core business services (Firestore updates)
│   ├── theme/                 # Branding colors and layout tokens
│   └── types/                 # TypeScript interfaces
└── app.json                   # Expo build configuration metadata
```

---

## 📄 License
This project is proprietary and built exclusively for the **Halai Memon Moti Jamat (HMMJ)** Education Committee.
