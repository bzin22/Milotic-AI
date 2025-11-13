# rn-client

An Expo-powered React Native client that renders a full-screen creative for a
given display identifier. The identifier is persisted locally so a display can
reconnect to the edge function without operator input.

## Features

- Enter a display identifier and sync with a mock edge function.
- Persist the identifier with AsyncStorage so the app auto-loads on restart.
- Show the resolved creative full-screen with helpful status messaging.

## Getting Started

### Android Development

```bash
cd rn-client
npm install          # install dependencies (first time only)
npm run android      # does everything: emulator, server, and connection
```

That's it! The `android` script will:
- Start the emulator (if not running)
- Set up port forwarding
- Start the Expo dev server
- Connect Expo Go automatically

### iOS/Web Development

```bash
cd rn-client
npm install
npm run ios          # for iOS simulator
npm run web          # for web browser
```

The mock edge function is powered by JSONPlaceholder. Each identifier is hashed
to a deterministic photo ID, so the same identifier always yields the same
image URL. Update `src/services/mockEdgeClient.ts` with your real endpoint when
it is available.

