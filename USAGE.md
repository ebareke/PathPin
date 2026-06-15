# Using and building PathPin

## Using the app

### Pinning places

- **Pin my parking** (Nearby tab): one tap saves your current location as your
  parking spot. Tapping again later updates it — there is always exactly one
  current parking pin.
- **New note** (the ＋ button, or the Notes tab): give it a title and details,
  pick a category (auto-suggested from the text), and pin it to your current
  location. Optionally turn on **Remind me near here** with a radius — you'll
  get a local notification when you next arrive nearby.
- **Voice-to-note**: in the note editor, tap 🎤 Dictate and speak; the
  transcript fills the note body in your UI language. (Full builds only.)

### Finding your way back

- The **Nearby** tab lists every pin sorted by current distance, nearest first.
- Tap any pin to open the **Guide**: a compass arrow points the way and the
  distance counts down as you walk. When you're within ~15 m it switches to
  "You have arrived". **Open in Maps** hands off to Apple/Google Maps for
  turn-by-turn if you prefer.
- The **Notes** tab lets you search and filter by category.

### Settings

- **Language**: System / English / Français / Español / Deutsch / Nederlands /
  中文. "System" follows your device language (English fallback).
- **Distance units**: Auto (imperial in the US, metric elsewhere) / Metric /
  Imperial.
- **Biometric lock**: require Face ID / fingerprint at launch.
- **Encrypted backup**: export all notes as an AES-256 encrypted file protected
  by a passphrase you choose (min. 8 characters — no recovery if forgotten).
  Import replaces all current data after passphrase verification.

## Building from source

Requires Node 20+.

```bash
npm install
npm run typecheck && npm test
npx expo start          # development server
```

- **Expo Go** (fastest): scan the QR code. Everything works except voice-to-note
  and background geofence reminders (native modules).
- **Development build** (full features):

  ```bash
  npm install -g eas-cli
  eas login
  eas build --profile development --platform android   # or ios
  ```

  Builds run on Expo's servers; install the result from a link, then connect it
  to `npx expo start` like Expo Go.

## Permissions explained

| Permission | Why | When asked |
|---|---|---|
| Location (when in use) | Show notes near you, guide you back | First open of Nearby |
| Location (always/background) | Geofence reminders on arrival | Only when you enable your first reminder |
| Microphone + speech | Voice-to-note dictation | First time you tap 🎤 |
| Notifications | Deliver arrival reminders | When you enable a reminder |
| Face ID / biometrics | Optional app lock | When you turn the lock on |

PathPin requests each permission only at the moment the feature needs it, and
every feature degrades gracefully if you decline.

## Deploying to the stores

```bash
eas build --profile production --platform all
eas submit --platform ios        # after setting ascAppId in eas.json
eas submit --platform android    # after one manual AAB upload in Play Console
```

The privacy policy required by both stores is published at
<https://ebareke.github.io/PathPin/>.

Pre-submission checklist:

- [ ] Apple Developer / Play Console accounts active.
- [ ] `ascAppId` set in `eas.json` (iOS).
- [ ] App Privacy (Apple): **Data Not Collected**. Data safety (Google): no
      collection, no sharing.
- [ ] Background-location justification ready (Apple/Google both ask): "used
      solely for on-device arrival reminders the user explicitly enables;
      location is never transmitted or stored off-device."
- [ ] Replace placeholder icons in `assets/` with final artwork.
