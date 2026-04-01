import type { PronunciationResult } from '../types';

// Enhanced Speech Service with Google Cloud integration + fallback to Web Speech API

const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;

export class EnhancedSpeechService {
  private recognition: any;
  private isListening: boolean = false;
  private googleApiKey: string | null = null;
  private preferredProvider: string = 'elevenlabs';
  private allowWebFallback: boolean = true;
  private lastProviderUsed: 'elevenlabs' | 'openai' | 'google' | 'web' = 'web';

  constructor(googleApiKey?: string) {
    this.googleApiKey = googleApiKey || import.meta.env.VITE_GOOGLE_CLOUD_API_KEY || null;
    this.preferredProvider = import.meta.env.VITE_TTS_PROVIDER || 'elevenlabs';
    this.allowWebFallback = String(import.meta.env.VITE_ALLOW_WEB_TTS_FALLBACK || 'true') === 'true';

    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = this.getRecognitionLanguage();
      this.recognition.maxAlternatives = 5;
    }
  }

  private getRecognitionLanguage(): string {
    // Current game content is Finland city names, so we prioritize Finnish recognition.
    return 'fi-FI';
  }

  /**
   * Start listening to user pronunciation
   */
  startListening(): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        reject(new Error('Speech Recognition not supported in this browser'));
        return;
      }

      this.isListening = true;

      this.recognition.onstart = () => {
        console.log('Speech recognition started');
      };

      this.recognition.onresult = (event: any) => {
        const alternatives: string[] = [];
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          for (let j = 0; j < result.length; j++) {
            const alt = (result[j]?.transcript || '').trim();
            if (alt) alternatives.push(alt);
          }
        }

        const unique = [...new Set(alternatives)].slice(0, 5);
        resolve(unique.join(' || '));
      };

      this.recognition.onerror = (event: any) => {
        reject(new Error(`Speech recognition error: ${event.error}`));
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };

      this.recognition.start();
    });
  }

  /**
   * Stop listening
   */
  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.abort();
      this.isListening = false;
    }
  }

  /**
   * Compare pronunciations using phonetic algorithm
   */
  comparePronunciations(
    targetWord: string,
    userPronunciation: string
  ): PronunciationResult {
    const target = this.normalizeAndPhoneticize(targetWord);
    const targetVariants = this.buildPhoneticVariants(target);
    const candidates = userPronunciation
      .split('||')
      .map((s) => s.trim())
      .filter(Boolean);

    const safeCandidates = candidates.length > 0 ? candidates : [userPronunciation];

    let bestSimilarity = 0;
    let bestCandidate = safeCandidates[0] || '';
    let bestNormalizedCandidate = this.normalizeAndPhoneticize(bestCandidate);

    for (const candidate of safeCandidates) {
      const normalized = this.normalizeAndPhoneticize(candidate);
      const candidateVariants = this.buildPhoneticVariants(normalized);
      const similarity = this.getBestSimilarity(targetVariants, candidateVariants);
      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestCandidate = candidate;
        bestNormalizedCandidate = normalized;
      }
    }

    const threshold = this.getDynamicThreshold(target);
    const exactMatch = bestNormalizedCandidate === target;
    const containsMatch =
      bestNormalizedCandidate.includes(target) || target.includes(bestNormalizedCandidate);
    const startsNear = bestNormalizedCandidate.slice(0, 2) === target.slice(0, 2);
    const endsNear = bestNormalizedCandidate.slice(-2) === target.slice(-2);
    const isCorrect =
      exactMatch ||
      (containsMatch && bestNormalizedCandidate.length >= Math.max(3, target.length - 2)) ||
      bestSimilarity >= threshold ||
      (bestSimilarity >= threshold - 0.06 && (startsNear || endsNear));
    const confidence = Math.min(100, Math.round(bestSimilarity * 100));

    return {
      confidence,
      isCorrect,
      userPronunciation: bestCandidate,
    };
  }

  private getDynamicThreshold(normalizedTarget: string): number {
    const length = normalizedTarget.length;
    if (length <= 4) return 0.74;
    if (length <= 7) return 0.69;
    return 0.64;
  }

  /**
   * Phonetic normalization for better pronunciation detection
   */
  private normalizeAndPhoneticize(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '')
      .replace(/[.,!?;:]/g, '')
      // Finnish city name simplifications for speech-to-text noise.
      .replace(/å/g, 'a')
      .replace(/ä/g, 'a')
      .replace(/ö/g, 'o')
      .replace(/w/g, 'v')
      .replace(/x/g, 'ks')
      .replace(/ph/g, 'f')
      .replace(/sh/g, 's')
      .replace(/ch/g, 'h')
      .replace(/qu/g, 'k')
      .replace(/q/g, 'k')
      .replace(/c(?=[eiy])/g, 's')
      .replace(/c/g, 'k')
      .replace(/j/g, 'y')
      .replace(/y/g, 'i')
      .replace(/oo/g, 'o')
      .replace(/aa/g, 'a')
      .replace(/ii/g, 'i')
      .replace(/uu/g, 'u')
      .replace(/kk/g, 'k')
      .replace(/pp/g, 'p')
      .replace(/tt/g, 't')
      .replace(/ll/g, 'l')
      .replace(/nn/g, 'n')
      .replace(/z/g, 's');
  }

  private buildPhoneticVariants(text: string): string[] {
    const variants = new Set<string>([text]);

    variants.add(text.replace(/h/g, ''));
    variants.add(text.replace(/v/g, 'w'));
    variants.add(text.replace(/ks/g, 'x'));
    variants.add(text.replace(/i/g, 'y'));
    variants.add(text.replace(/s/g, 'z'));

    return [...variants].filter(Boolean);
  }

  private getBestSimilarity(targetVariants: string[], candidateVariants: string[]): number {
    let best = 0;
    for (const t of targetVariants) {
      for (const c of candidateVariants) {
        const score = this.calculateSimilarity(t, c);
        if (score > best) best = score;
      }
    }
    return best;
  }

  /**
   * Calculate similarity between two strings (Levenshtein)
   */
  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) {
      return 1.0;
    }

    const editDistance = this.getEditDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Levenshtein distance algorithm
   */
  private getEditDistance(s1: string, s2: string): number {
    const costs: number[] = [];

    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }

    return costs[s2.length];
  }

  /**
   * Text-to-Speech functionality with AI-first Finnish pronunciation.
   */
  async speakWord(word: string): Promise<void> {
    // AI-only order for Finnish: preferred AI -> secondary AI -> optional Web fallback.
    const providers = this.resolveProviderOrder();

    let lastError: unknown = null;

    for (const provider of providers) {
      try {
        if (provider === 'openai') {
          await this.speakWithOpenAI(word);
          this.lastProviderUsed = 'openai';
          return;
        }

        if (provider === 'elevenlabs') {
          await this.speakWithElevenLabs(word);
          this.lastProviderUsed = 'elevenlabs';
          return;
        }

        await this.speakWithGoogleCloud(word);
        this.lastProviderUsed = 'google';
        return;
      } catch (error) {
        lastError = error;
        console.warn(`${provider} TTS unavailable, trying next provider...`, error);
      }
    }

    if (this.allowWebFallback) {
      try {
        await this.speakWithWebSpeechAPI(word);
        this.lastProviderUsed = 'web';
        return;
      } catch (error) {
        lastError = error;
      }
    }

    throw new Error(
      this.allowWebFallback
        ? `Nenhum motor de voz disponível. Erro: ${String(lastError)}`
        : 'Voz IA indisponível. Configure ELEVENLABS_API_KEY, OPENAI_API_KEY ou VITE_GOOGLE_CLOUD_API_KEY para obter pronúncia nativa.'
    );
  }

  private resolveProviderOrder(): Array<'elevenlabs' | 'openai' | 'google'> {
    const available: Array<'elevenlabs' | 'openai' | 'google'> = [];
    // ElevenLabs key is server-side (ELEVENLABS_API_KEY), so we can always try proxy.
    available.push('elevenlabs');
    available.push('openai');
    if (this.googleApiKey) available.push('google');

    if (this.preferredProvider === 'google') {
      return ['google', ...available.filter((p) => p !== 'google')];
    }
    if (this.preferredProvider === 'openai') {
      return ['openai', ...available.filter((p) => p !== 'openai')];
    }
    return ['elevenlabs', ...available.filter((p) => p !== 'elevenlabs')];
  }

  private async speakWithElevenLabs(word: string): Promise<void> {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: 'elevenlabs',
        text: word,
        language: 'fi',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'ElevenLabs proxy TTS error');
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to play ElevenLabs audio'));
      };
      audio.play().catch((err) => {
        URL.revokeObjectURL(url);
        reject(err);
      });
    });
  }

  private async speakWithOpenAI(word: string): Promise<void> {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: word,
        voice: 'nova',
        language: 'fi-FI',
        instructions:
          'Say only this Finnish word with native Finnish pronunciation, naturally and fluidly. Do not spell syllables, do not pause between parts, do not add extra words.',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || 'OpenAI proxy TTS error');
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to play OpenAI audio'));
      };
      audio.play().catch((err) => {
        URL.revokeObjectURL(url);
        reject(err);
      });
    });
  }

  /**
   * Speak using Google Cloud Text-to-Speech (Neural2 - highest quality natural voices)
   */
  private async speakWithGoogleCloud(word: string): Promise<void> {
    if (!this.googleApiKey) {
      throw new Error('Google Cloud API key not configured');
    }

    const response = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${this.googleApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: { text: word },
          voice: {
            languageCode: 'fi-FI',
            name: 'fi-FI-Neural2-A',
            ssmlGender: 'FEMALE',
          },
          audioConfig: {
            audioEncoding: 'MP3',
            pitch: 0,
            speakingRate: 0.95,
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Google Cloud TTS error');
    }

    const audioContent = data.audioContent;
    const audio = new Audio(`data:audio/mp3;base64,${audioContent}`);
    audio.volume = 1;

    return new Promise((resolve, reject) => {
      audio.onended = () => {
        resolve();
      };
      audio.onerror = () => {
        reject(new Error('Failed to play audio'));
      };
      audio.play().catch(reject);
    });
  }

  /**
   * Speak using Web Speech API (fallback)
   */
  private async speakWithWebSpeechAPI(word: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = this.getRecognitionLanguage();
      utterance.rate = 0.88;
      utterance.pitch = 1.0;
      utterance.volume = 1;

      // Prefer voices that sound less robotic on common browsers.
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) =>
        /fi-FI|fi_FI|Finnish|Suomi/i.test(`${v.lang} ${v.name}`)
      );
      if (preferred) {
        utterance.voice = preferred;
      }

      utterance.onend = () => {
        resolve();
      };

      utterance.onerror = () => {
        reject(new Error('Text-to-speech failed'));
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    });
  }

  /**
   * Check if Speech API is supported
   */
  isSupported(): boolean {
    return !!SpeechRecognition && !!window.speechSynthesis;
  }

  /**
   * Get current TTS provider
   */
  getTTSProvider(): string {
    if (this.lastProviderUsed === 'elevenlabs') return 'ElevenLabs AI Voice';
    if (this.lastProviderUsed === 'openai') return 'OpenAI TTS';
    if (this.lastProviderUsed === 'google') return 'Google Neural TTS';
    return 'Voz do navegador';
  }
}

export default new EnhancedSpeechService();
