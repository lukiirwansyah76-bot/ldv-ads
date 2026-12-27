# LDV Ads Studio Android app

This is a lightweight Android WebView application for the existing Ads Studio website.

- App ID: `com.lukidigitalvision.adsstudio`
- Start page: https://lukiirwansyah76-bot.github.io/ldv-ads/
- Requires internet access.
- Uses the existing GitHub Pages website and Cloudflare Worker API.
- Does not contain admin passwords, API secrets, or database credentials.
- The app keeps Ads Studio pages inside the app and opens unrelated external links in the browser.

## Build a debug APK

Requires JDK 17, Android SDK (API 35), and Gradle 8.9:

```sh
gradle --no-daemon assembleDebug
```

Output: `app/build/outputs/apk/debug/app-debug.apk`.

The repository GitHub Actions workflow builds this APK and uploads it as a downloadable artifact. This debug APK is signed with the standard Android debug key and is suitable for direct testing, not Play Store publishing.
