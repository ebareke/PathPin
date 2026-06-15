# Changelog

All notable changes to PathPin are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] — 2026-06-15

First complete version.

### Added

- GPS-linked notes pinned to your current location, in 10 categories
  (parking, entrance, transit, Wi-Fi, workspace, food, shopping, home,
  health, other).
- One-tap "Pin my parking" parking memory, updated in place.
- Nearby screen: all pins sorted by live distance, nearest first.
- Compass Guide screen: directional arrow + live distance, "arrived" state at
  ~15 m, and one-tap hand-off to the system maps app.
- On-device geofence reminders: optional local notification when you arrive
  near a pinned place (no data leaves the device).
- Voice-to-note dictation in all six UI languages (full builds).
- Context recognition: notes auto-categorized from their text via
  multilingual keyword matching.
- Offline-first SQLite storage; the only network call is the maps hand-off.
- Encrypted backups: AES-256-CBC + HMAC-SHA256 (encrypt-then-MAC), PBKDF2
  passphrase derivation; export via the system share sheet, import with
  passphrase verification.
- Optional biometric app lock (Face ID / fingerprint / device credential).
- UI in English (default), French, Spanish, German, Dutch and Chinese, with
  localized iOS permission strings in all six languages.
- Distance units (metric/imperial) auto-detected from the device region, with
  a manual override.
- 47 unit tests covering geo math, category recognition, backup crypto,
  payload validation and i18n catalogs.

### Not included (by design)

- No monetization of any kind (personal, non-commercial project).
- No backend, account, or cloud sync — all data is local.
