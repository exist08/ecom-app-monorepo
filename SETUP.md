# ShopApp — Complete Setup Guide

## What's in this project

```
ecom-app/
├── packages/
│   ├── shared/          ← TypeScript types shared by both apps
│   ├── mobile/          ← React Native CLI app
│   └── web/             ← React + Vite web app (runs in WebViews)
├── package.json         ← pnpm workspace root
└── pnpm-workspace.yaml
```

---

## Step 1 — Prerequisites

Install these if you don't have them:

```bash
# Node.js 18+ (check with: node -v)
# pnpm
npm install -g pnpm

# React Native CLI
npm install -g react-native-cli

# Android: Install Android Studio + SDK
# iOS (Mac only): Install Xcode + CocoaPods
sudo gem install cocoapods
```

---

## Step 2 — Create the React Native project INSIDE packages/mobile

The files in packages/mobile/ are the source files only.
You need to run `react-native init` to generate the native Android/iOS folders.

```bash
cd packages

# This generates the full RN project (android/, ios/, node_modules/, etc.)
npx react-native@0.73.6 init mobile --template react-native-template-typescript --version 0.73.6

# IMPORTANT: When asked "overwrite package.json?" → say YES
# When asked "overwrite App.tsx?" → say YES
# When asked "overwrite tsconfig.json?" → say YES
```

---

## Step 3 — Install all dependencies

```bash
# From the monorepo root
cd ..  # back to ecom-app/
pnpm install
```

If pnpm can't resolve workspace packages, run:
```bash
pnpm install --shamefully-hoist
```

---

## Step 4 — Install babel-plugin-module-resolver (needed for @ecom/shared alias)

```bash
cd packages/mobile
pnpm add -D babel-plugin-module-resolver
```

---

## Step 5 — iOS setup (Mac only)

```bash
cd packages/mobile/ios
pod install
cd ..
```

---

## Step 6 — Link native modules

These packages have native code that must be linked:

### react-native-mmkv
Autolinking handles this. Just make sure you ran `pod install` (iOS).
For Android it links automatically.

### react-native-splash-screen

**Android** — edit `packages/mobile/android/app/src/main/java/com/mobile/MainActivity.java`:
```java
import android.os.Bundle;
import org.devio.rn.splashscreen.SplashScreen;

public class MainActivity extends ReactActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    SplashScreen.show(this);  // ADD THIS LINE (before super)
    super.onCreate(savedInstanceState);
  }
  // ... rest of file
}
```

Create the splash screen layout at `packages/mobile/android/app/src/main/res/layout/launch_screen.xml`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<RelativeLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#6C63FF">
    <TextView
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="ShopApp"
        android:textColor="#FFFFFF"
        android:textSize="32sp"
        android:layout_centerInParent="true"/>
</RelativeLayout>
```

**iOS** — in `packages/mobile/ios/mobile/AppDelegate.mm`, add:
```objc
#import "RNSplashScreen.h"

// Inside application:didFinishLaunchingWithOptions, before return YES:
[RNSplashScreen show];
```

### react-native-vector-icons

**Android** — add to `packages/mobile/android/app/build.gradle`:
```gradle
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"
```

**iOS** — add fonts to `Info.plist` (inside the `<dict>` tag):
```xml
<key>UIAppFonts</key>
<array>
  <string>MaterialIcons.ttf</string>
  <string>Ionicons.ttf</string>
</array>
```

---

## Step 7 — Android emulator network fix

Android emulators can't reach your Mac/PC's localhost via `localhost`.
They use the special IP `10.0.2.2` instead.

The code in `packages/mobile/src/screens/WebScreens.tsx` already handles this:
```ts
const WEB_BASE = __DEV__
  ? 'http://10.0.2.2:5173'   // Android emulator
  : 'https://ecom.myapp.com'
```

For iOS Simulator, change it to:
```ts
const WEB_BASE = __DEV__
  ? 'http://localhost:5173'   // iOS simulator
  : 'https://ecom.myapp.com'
```

For a real Android device on the same Wi-Fi, use your computer's local IP:
```ts
'http://192.168.x.x:5173'  // find with: ipconfig (Windows) or ifconfig (Mac)
```

---

## Step 8 — Allow HTTP traffic (Android)

By default Android blocks HTTP. Since dev uses http://10.0.2.2, add this.

Edit `packages/mobile/android/app/src/main/AndroidManifest.xml`:
```xml
<application
  android:usesCleartextTraffic="true"   ← ADD THIS
  ...>
```

---

## Step 9 — Running the app

You need TWO terminals:

**Terminal 1 — Start the web app:**
```bash
cd packages/web
pnpm dev
# Vite starts on http://localhost:5173
```

**Terminal 2 — Start React Native:**
```bash
cd packages/mobile
pnpm start          # Metro bundler
# In a 3rd terminal:
pnpm android        # or: pnpm ios
```

---

## How state sync works (quick reference)

```
App starts
  → RN loads cart from MMKV (persisted)
  → WebView loads, fires READY signal
  → RN injects current cart state into WebView

User taps "Add to Cart" in WebView (Home page)
  → Web calls window.bridge.send({ type: 'CART_ADD', item })
  → RN receives via onMessage, calls cartStore.addItem()
  → MMKV persists automatically (zustand persist middleware)
  → RN cart badge updates immediately (reads from Zustand)

User taps "Add to Cart" in RN (ProductDetail screen)
  → Calls cartStore.addItem() directly
  → MMKV persists automatically
  → Next time CartWebScreen loads, READY fires and gets updated state

App restart
  → Zustand persist reads MMKV on first access
  → Cart is restored before any screen renders
```

---

## Project structure explained

| File | What it does |
|------|-------------|
| `packages/shared/src/index.ts` | All TypeScript types — the contract between RN and Web |
| `packages/mobile/src/bridge/index.ts` | Bridge hub: handles all messages from WebView, pushes events back |
| `packages/mobile/src/store/cartStore.ts` | Zustand cart state + MMKV persistence |
| `packages/mobile/src/store/addressStore.ts` | Zustand address state + MMKV persistence |
| `packages/mobile/src/components/AppWebView.tsx` | Reusable WebView with bridge wired in |
| `packages/mobile/src/navigation/index.tsx` | Stack navigator + bottom tabs |
| `packages/web/src/hooks/useBridge.ts` | Web side of the bridge, detects if running in RN |
| `packages/web/src/store/cartStore.ts` | Web cart state (ephmeral in RN, localStorage in browser) |

---

## Common errors

**"Unable to resolve module @ecom/shared"**
→ Check `metro.config.js` watchFolders includes the shared package path.
→ Run `pnpm install` from the monorepo root again.
→ Restart Metro with `--reset-cache`: `pnpm start --reset-cache`

**WebView shows blank screen**
→ Make sure `pnpm dev` is running in packages/web
→ Check the URL in WebScreens.tsx matches your setup (10.0.2.2 vs localhost)
→ Check Android manifest has `usesCleartextTraffic="true"`

**Cart doesn't persist after restart**
→ MMKV is fine — check zustand persist name is unique ('cart-storage')
→ Run on a real device or proper emulator (not web browser)

**pod install fails**
→ `cd packages/mobile/ios && pod repo update && pod install`

---

## Next steps to extend

1. **Add search to bridge** — let ProductDetail deep link from web search results
2. **Add auth** — store JWT in MMKV, inject into WebView headers
3. **Add push notifications** — RN handles FCM, web page shows the count
4. **Deploy web app** — push packages/web to Vercel/Netlify, update WEB_BASE URL
5. **Add loading skeleton** — replace ActivityIndicator in AppWebView with shimmer
