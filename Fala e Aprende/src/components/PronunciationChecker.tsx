import React, { useState } from 'react';
import { FaMicrophone, FaCheck, FaTimes } from 'react-icons/fa';
import type { PronunciationResult } from '../types';
import enhancedSpeechService from '../services/enhancedSpeechService.ts';

interface PronunciationCheckerProps {
  targetWord: string;
  onResult: (result: PronunciationResult) => void;
  isDisabled?: boolean;
}

export const PronunciationChecker: React.FC<PronunciationCheckerProps> = ({
  targetWord,
  onResult,
  isDisabled = false,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [error, setError] = useState('');

  const handleStartRecording = async () => {
    setError('');
    setResult(null);
    setIsRecording(true);

    try {
      const userPronunciation = await enhancedSpeechService.startListening();
      const comparisonResult = enhancedSpeechService.comparePronunciations(
        targetWord,
        userPronunciation
      );
      setResult(comparisonResult);
      onResult(comparisonResult);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Recording failed';
      setError(errorMessage);
      console.error('Recording error:', err);
    } finally {
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    enhancedSpeechService.stopListening();
    setIsRecording(false);
  };

  return (
    <div className="pronunciation-checker">
      <button
        onClick={isRecording ? handleStopRecording : handleStartRecording}
        disabled={isDisabled}
        className={`record-button ${isRecording ? 'recording' : ''}`}
      >
        <FaMicrophone size={24} />
        {isRecording ? 'A ouvir... Parar' : 'Gravar pronúncia'}
      </button>

      {error && (
        <div className="error-message">
          <p>{error}</p>
          <small>Confirma se o microfone está ativo e autorizado no browser.</small>
        </div>
      )}

      {result && (
        <div className={`result-feedback ${result.isCorrect ? 'correct bounce-animation' : 'incorrect shake-animation'}`}>
          <div className="result-icon">
            {result.isCorrect ? (
              <FaCheck size={32} color="#4CAF50" />
            ) : (
              <FaTimes size={32} color="#f44336" />
            )}
          </div>
          <div className="result-text">
            <p className="result-status">
              {result.isCorrect ? '🎉 Perfeito!' : '😅 Tenta Novamente!'}
            </p>
            <p className="result-confidence">
              Confiança: {result.confidence}%
            </p>
            <p className="result-pronunciation">
              Disseste: <strong>{result.userPronunciation}</strong>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
