import React from 'react';
import { FaVolumeUp } from 'react-icons/fa';
import type { Word } from '../types';
import enhancedSpeechService from '../services/enhancedSpeechService.ts';

interface WordCardProps {
  word: Word;
  isActive: boolean;
  onSpeakComplete?: () => void;
}

export const WordCard: React.FC<WordCardProps> = ({
  word,
  isActive,
  onSpeakComplete,
}) => {
  const [isSpeaking, setIsSpeaking] = React.useState(false);
  const [ttsError, setTtsError] = React.useState('');

  const handleSpeak = async () => {
    setIsSpeaking(true);
    setTtsError('');
    try {
      await enhancedSpeechService.speakWord(word.text);
    } catch (error) {
      console.error('Error speaking word:', error);
      setTtsError(error instanceof Error ? error.message : 'Falha na voz IA.');
    } finally {
      setIsSpeaking(false);
      onSpeakComplete?.();
    }
  };

  return (
    <div className={`word-card ${isActive ? 'active' : ''}`}>
      <div className="word-display">
        <h2>{word.text}</h2>
      </div>

      <button
        onClick={handleSpeak}
        disabled={isSpeaking}
        className="speak-button"
        title="Click to hear pronunciation"
      >
        <FaVolumeUp size={24} />
        {isSpeaking ? 'A reproduzir...' : 'Ouvir pronúncia'}
      </button>

      {ttsError && (
        <div className="word-accent">
          <small>{ttsError}</small>
        </div>
      )}
    </div>
  );
};
