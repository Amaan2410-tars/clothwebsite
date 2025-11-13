# LittleBigStore Mobile App

React Native mobile application for iOS and Android.

## Setup

### Prerequisites

- Node.js 18+
- React Native CLI
- Xcode (for iOS)
- Android Studio (for Android)

### Installation

```bash
cd apps/mobile
npm install
cd ios && pod install && cd ..
```

### Running

**iOS:**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

## Features

- Home screen with categories and featured products
- Product listing and detail pages
- Shopping cart
- User account management
- Order tracking (ready for implementation)

## API Integration

The app uses the same API as the web frontend. Configure the API URL in:
- `src/config/api.ts`

## Navigation

- Bottom tab navigation (Home, Cart, Account)
- Stack navigation for product details
- Deep linking ready

