# PathPin

**Your urban memory, pinned to the map. 100 % offline.**

PathPin is a privacy-first, offline-first mobile app that attaches contextual
notes to places: where you parked, the building entrance code, which metro exit
to take, the café Wi-Fi password, a quiet desk with an outlet. It then guides
you back with a live compass arrow and distance — and can remind you when you
arrive nearby, all through on-device geofencing.

A personal, non-commercial project by [Eric Bareke](https://github.com/ebareke).
No servers, no accounts, no ads, no tracking, no monetization. Every note and
coordinate stays on your phone.

Built with **Expo SDK 56 / React Native / TypeScript**. UI in **English
(default), French, Spanish, German, Dutch and Chinese**, auto-detected from the
device language. Distance units (metric/imperial) auto-detected from the device
region.

## Features

- 📍 **GPS-linked notes** — pin a note to your exact location, organized into
  10 categories (parking, entrance, transit, Wi-Fi, workspace, and more).
- 🅿️ **One-tap parking memory** — "Pin my parking" saves (or updates) where
  you left the car; find it again from the Nearby list.
- 🧭 **Compass guide** — a directional arrow and live distance walk you back to
  any pin, with an "arrived" state and a one-tap hand-off to your maps app.
- 🔔 **Smart reminders** — optional on-device geofence fires a local
  notification when you arrive near a pinned place. Nothing is transmitted.
- 🎤 **Voice-to-note** — dictate a note in any of the six UI languages
  (full builds; uses the OS speech recognizer).
- 🧠 **Context recognition** — notes are auto-categorized from their text in
  all six languages.
- 🔐 **Security** — optional biometric lock; AES-256 encrypted, passphrase-
  protected backup export/import (encrypt-then-MAC).
- 🌐 **Offline-first** — SQLite on-device; the only network call is the
  hand-off to your installed maps app. No backend.
- ⚖️ **Privacy by architecture** — nothing to collect, nothing to leak.
  Compliant with GDPR, PIPEDA (Canada) and Quebec Law 25.
  Policy: <https://ebareke.github.io/PathPin/>

## Quick start

Requires Node 20+.

```bash
git clone https://github.com/ebareke/PathPin.git
cd PathPin
npm install
npx expo start        # scan the QR with Expo Go
```

```bash
npm run typecheck     # tsc --noEmit
npm test              # 47 jest unit tests
```

In Expo Go everything works except **voice-to-note** and **background
geofence reminders**, which are native modules — use a development build for
those (see [USAGE.md](USAGE.md)).

## Project layout

```
src/
  domain/        Pure business logic (fully unit-tested, no RN imports)
    geo.ts             Haversine distance, bearing, distance formatting
    categories.ts      10 categories + 6-language keyword recognition
    backup.ts          Backup payload shape + validation
    types.ts           Core domain types
  db/            SQLite schema, migrations, note repository
  services/      Location, geofencing, speech, encrypted backup, settings
    envelope.ts        Pure backup crypto (unit-tested)
  i18n/          en (default) · fr · es · de · nl · zh
  state/         App context (settings, locale, units, data version)
  screens/       Nearby, Guide (compass), Notes, NoteEdit (voice), Settings, Lock
  components/    Compass arrow (SVG), UI primitives
__tests__/       47 unit tests (geo, categories, crypto, backup, i18n)
docs/            Privacy policy (source + published page)
```

## Documentation

| File | Contents |
|---|---|
| [USAGE.md](USAGE.md) | Using the app, building it, deploying to the stores |
| [docs/PRIVACY-POLICY.md](docs/PRIVACY-POLICY.md) | Privacy policy (multilingual) — published at <https://ebareke.github.io/PathPin/> |
| [CHANGELOG.md](CHANGELOG.md) | Release history |
| [ROADMAP.md](ROADMAP.md) | Planned and considered features |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [SECURITY.md](SECURITY.md) | Security model and how to report issues |

## Authors

- Eric Bareke — <eb.bioinfo@pm.me>
- Ethan Mugisha — <eb.mtl@pm.me>
- Conrad Bareke — <eb.mtl@pm.me>

## License

[MIT](LICENSE) © 2026 Eric Bareke. PathPin is a personal, non-commercial
project; the app is free, with no monetization of any kind.
