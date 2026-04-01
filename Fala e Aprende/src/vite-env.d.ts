// Extend Window interface for Speech APIs
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
    speechSynthesis: SpeechSynthesis;
  }
}

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLOUD_API_KEY?: string;
  readonly VITE_TTS_PROVIDER?: 'openai' | 'google' | 'web';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

export {};
