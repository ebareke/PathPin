# Roadmap

PathPin is a personal, non-commercial project; this roadmap is indicative, not
a commitment. Items move as real-world usage dictates.

## Near term

- **Field-tuning the arrival radius and geofence radii** against real walking
  behavior (`ARRIVAL_RADIUS_M` in `src/screens/GuideScreen.tsx`; the radius
  options in `src/screens/NoteEditScreen.tsx`).
- **Final app icon and splash artwork** (current assets are placeholders).
- **First store release** via EAS.

## Considered

- **Note suggestions on the lock screen / widgets** — surface the nearest
  relevant note (e.g. parking when you leave the car) without opening the app.
- **A lightweight map view** of all pins (currently the app is list + compass
  to stay dependency-light and offline; a map tile layer would add weight).
- **Photo attachment** to a note (e.g. a photo of the parking level sign),
  stored locally only.
- **Apple Watch / Wear OS companion** for the compass guide.
- **More UI languages** — Italian, Portuguese, Japanese (catalogs are typed
  `typeof en`, so adding one is copy-translate-register).
- **CSV export** alongside the encrypted backup.
- **Dark mode** (the theme is already token-based in `src/theme.ts`).
- **Auto-expiring notes** (e.g. a parking pin that clears itself after N hours).

## Explicitly out of scope

- Any form of monetization, ads, or tracking.
- Any mandatory cloud service or account. A backend would only ever be
  considered for *optional, end-to-end-encrypted* multi-device sync, and even
  then the offline-first local database remains the source of truth.
- Sharing location with third parties or other users.
