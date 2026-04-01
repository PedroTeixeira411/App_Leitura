import type { PronunciationResult } from '../types';

// Initialize Web Speech API
const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;

export class SpeechService {
  private recognition: any;
  private isListening: boolean = false;

  constructor() {
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'pt-PT'; // Portuguese Portugal
    }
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
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        resolve(transcript);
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
   * Compare pronunciations using similarity algorithm
   */
  comparePronunciations(
    targetWord: string,
    userPronunciation: string
  ): PronunciationResult {
    const target = this.normalizePronunciation(targetWord);
    const user = this.normalizePronunciation(userPronunciation);

    // Calculate similarity using Levenshtein distance
    const similarity = this.calculateSimilarity(target, user);

    // Consider correct if similarity is above 90% (very strict - must be pronounced well)
    const isCorrect = similarity >= 0.90;
    const confidence = Math.min(100, Math.round(similarity * 100));

    return {
      confidence,
      isCorrect,
      userPronunciation,
    };
  }

  /**
   * Normalize pronunciation for comparison
   */
  private normalizePronunciation(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '')
      .replace(/[.,!?;:]/g, '');
  }

  /**
   * Calculate similarity between two strings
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
   * Text-to-Speech functionality
   */
  async speakWord(word: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'pt-PT';
      utterance.rate = 0.65; // Slower for better clarity
      utterance.pitch = 1.1; // Slightly higher pitch - more natural
      utterance.volume = 1;

      utterance.onend = () => {
        resolve();
      };

      utterance.onerror = () => {
        reject(new Error('Text-to-speech failed'));
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  /**
   * Check if Speech API is supported
   */
  isSupported(): boolean {
    return !!SpeechRecognition && !!window.speechSynthesis;
  }
}

export default new SpeechService();
