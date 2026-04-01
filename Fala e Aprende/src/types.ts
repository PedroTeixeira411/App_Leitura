export interface Word {
  id: string;
  text: string;
  pronunciation?: string;
  audioUrl?: string;
  cityInfo?: {
    description: string;
    imageUrl?: string;
    wikiTitle?: string;
  };
}

export interface GameState {
  words: Word[];
  currentWordIndex: number;
  correctCount: number;
  totalAttempts: number;
  gameStatus: 'idle' | 'playing' | 'completed';
}

export interface PronunciationResult {
  confidence: number;
  isCorrect: boolean;
  userPronunciation: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  correct: number;
  attempts: number;
  accuracy: number;
  playedAt: string;
}
