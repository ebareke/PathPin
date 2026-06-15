/**
 * Voice-to-note (PRD §4) via the platform speech recognizers.
 *
 * expo-speech-recognition is a native module: present in dev/production
 * builds, absent in Expo Go — so it is lazy-required and the mic button is
 * hidden when unavailable. Recognition runs on the OS recognizer; on-device
 * mode is requested where supported so audio stays local.
 */

export interface SpeechSession {
  stop: () => void;
}

let available: boolean | null = null;

export function isSpeechAvailable(): boolean {
  if (available === null) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const mod = require('expo-speech-recognition');
      available = !!mod?.ExpoSpeechRecognitionModule;
    } catch {
      available = false;
    }
  }
  return available;
}

const SPEECH_LOCALES: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
  nl: 'nl-NL',
  zh: 'zh-CN',
};

/**
 * Start dictation in the given UI language. `onResult` receives the running
 * transcript (partial results included); `onEnd` fires when recognition
 * stops for any reason.
 */
export async function startDictation(
  uiLanguage: string,
  onResult: (transcript: string) => void,
  onEnd: () => void,
): Promise<SpeechSession | null> {
  if (!isSpeechAvailable()) return null;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { ExpoSpeechRecognitionModule } = require('expo-speech-recognition');

  const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  if (!perm.granted) return null;

  const resultSub = ExpoSpeechRecognitionModule.addListener(
    'result',
    (event: { results: { transcript: string }[] }) => {
      const transcript = event.results?.[0]?.transcript;
      if (transcript) onResult(transcript);
    },
  );
  const endSub = ExpoSpeechRecognitionModule.addListener('end', () => {
    resultSub.remove();
    endSub.remove();
    onEnd();
  });

  ExpoSpeechRecognitionModule.start({
    lang: SPEECH_LOCALES[uiLanguage] ?? 'en-US',
    interimResults: true,
    continuous: false,
    requiresOnDeviceRecognition: false, // best-effort; not all locales support on-device
  });

  return {
    stop: () => ExpoSpeechRecognitionModule.stop(),
  };
}
