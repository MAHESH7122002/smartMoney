# Metro Bundler Warnings - Explanation

## Overview

When running the mobile app with `pnpm dev --filter=mobile`, you may see validation warnings from the Metro bundler:

```
● Validation Warning:
  Unknown option "watcher.unstable_lazySha1" with value true was found.
  This is probably a typing mistake. Fixing it will remove this message.

● Validation Warning:
  Unknown option "watcher.unstable_autoSaveCache" with value {"debounceMs": 5000, "enabled": true} was found.
  This is probably a typing mistake. Fixing it will remove this message.
```

## What These Warnings Mean

These warnings are **non-critical** and come from Expo's default Metro bundler configuration. They indicate that:

1. **`watcher.unstable_lazySha1`** - An experimental option for optimizing file watching performance
2. **`watcher.unstable_autoSaveCache`** - An experimental option for automatically saving Metro's cache

Both are prefixed with `unstable_` because they are experimental features that may change in future versions.

## Why They Appear

Expo includes these experimental options in its default Metro configuration to improve development experience. However, the Metro schema validation doesn't recognize them as valid options yet, hence the warnings.

## Impact on Development

**None** - These warnings do not affect:
- App functionality
- Build process
- Development server performance
- Hot reloading
- Any other development features

The app runs normally despite these warnings.

## Why We Don't Remove Them

We could suppress these warnings by:
1. Removing the options from Expo's config
2. Overriding them in `metro.config.js`

However, we don't do this because:
- They provide performance benefits during development
- They're part of Expo's recommended configuration
- Removing them might impact development experience
- They're harmless and will be properly documented in future Metro versions

## How to Suppress Warnings (If Desired)

If you want to suppress these warnings, you can update `metro.config.js`:

```javascript
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Remove experimental watcher options
if (config.watchman) {
  delete config.watchman.unstable_lazySha1;
  delete config.watchman.unstable_autoSaveCache;
}

module.exports = withNativeWind(config, {
  input: "./global.css",
});
```

However, this is **not recommended** as it may impact development performance.

## React Native Version Warning

You may also see:

```
react-native@0.73.2 - expected version: 0.73.6
```

This is a minor version mismatch and is also non-critical. The app works correctly with 0.73.2.

## Summary

- ✅ Warnings are non-critical
- ✅ App functions normally
- ✅ No action required
- ✅ Safe to ignore during development

These warnings will likely be resolved in future versions of Expo and Metro when the experimental options are officially documented.
