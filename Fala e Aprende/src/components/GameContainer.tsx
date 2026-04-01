import React, { useState } from 'react';
import type { Word, PronunciationResult } from '../types';
import { WordCard } from './WordCard';
import { PronunciationChecker } from './PronunciationChecker';
import { ScoreBoard } from './ScoreBoard';

interface GameContainerProps {
  words: Word[];
  playerName?: string;
  targetScore?: number; // Default to 3 correct words
  onGameComplete?: (score: { correct: number; total: number }) => void;
  onBackToMenu?: () => void;
  onPlayAgain?: () => void;
}

export const GameContainer: React.FC<GameContainerProps> = ({
  words,
  playerName,
  targetScore = 3,
  onGameComplete,
  onBackToMenu,
  onPlayAgain,
}) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [wordAttempts, setWordAttempts] = useState<{ [key: string]: boolean }>({});
  const [cityModal, setCityModal] = useState<{
    city: string;
    description: string;
    imageUrl: string;
    loadingImage: boolean;
  } | null>(null);
  const [pendingRoundResolution, setPendingRoundResolution] = useState<{
    complete: boolean;
    correct: number;
    total: number;
  } | null>(null);

  const currentWord = words[currentWordIndex];

  const fetchCityImage = async (cityTitle: string): Promise<string | null> => {
    try {
      const response = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cityTitle)}`
      );
      if (!response.ok) return null;
      const data = await response.json();
      return data?.thumbnail?.source || data?.originalimage?.source || null;
    } catch {
      return null;
    }
  };

  const fallbackImageForWord = (word: Word): string => {
    return (
      word.cityInfo?.imageUrl ||
      `https://picsum.photos/seed/${encodeURIComponent(word.text)}/1200/700`
    );
  };

  const openCityModal = async (word: Word, stats: { complete: boolean; correct: number; total: number }) => {
    const initialDescription =
      word.cityInfo?.description || `${word.text} e uma cidade da Finlandia com historia e cultura proprias.`;

    setPendingRoundResolution(stats);
    setCityModal({
      city: word.text,
      description: initialDescription,
      imageUrl: fallbackImageForWord(word),
      loadingImage: true,
    });

    const imageUrl = await fetchCityImage(word.cityInfo?.wikiTitle || word.text);

    setCityModal((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        imageUrl: imageUrl || prev.imageUrl || fallbackImageForWord(word),
        loadingImage: false,
      };
    });
  };

  const handleContinueAfterCityModal = () => {
    const resolution = pendingRoundResolution;
    setCityModal(null);
    setPendingRoundResolution(null);

    if (!resolution) return;

    if (resolution.complete) {
      setGameComplete(true);
      onGameComplete?.({ correct: resolution.correct, total: resolution.total });
      return;
    }

    if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex((prev) => prev + 1);
    } else {
      setCurrentWordIndex(0);
    }
  };

  const handlePronunciationResult = (result: PronunciationResult) => {
    setTotalAttempts((prev) => prev + 1);

    if (result.isCorrect) {
      // Only count if not already correct
      if (!wordAttempts[currentWord.id]) {
        setCorrectCount((prev) => prev + 1);
        setWordAttempts((prev) => ({ ...prev, [currentWord.id]: true }));
        setConsecutiveCorrect((prev) => prev + 1);

        const nextCorrect = correctCount + 1;
        const nextTotal = totalAttempts + 1;
        const complete = nextCorrect >= targetScore;
        openCityModal(currentWord, { complete, correct: nextCorrect, total: nextTotal });
      }
    } else {
      setConsecutiveCorrect(0);
    }
  };

  const handleReset = () => {
    setCurrentWordIndex(0);
    setCorrectCount(0);
    setTotalAttempts(0);
    setConsecutiveCorrect(0);
    setGameComplete(false);
    setWordAttempts({});
    setCityModal(null);
    setPendingRoundResolution(null);
  };

  if (gameComplete) {
    return (
      <div className="game-complete-container">
        <div className="game-complete-content">
          <h1>🎉 Desafio Concluído! 🎉</h1>
          {playerName && <p><strong>{playerName}</strong>, excelente trabalho!</p>}
          <div className="final-stats">
            <p>
              Pronunciaste corretamente <strong>{correctCount}</strong> palavras!
            </p>
            <p>Total de tentativas: {totalAttempts}</p>
            <p>
              Precisão:{' '}
              {Math.round((correctCount / totalAttempts) * 100)}%
            </p>
          </div>
          <div className="menu-actions">
            <button onClick={onPlayAgain ?? handleReset} className="reset-button">
              Novo Jogo Aleatório
            </button>
            {onBackToMenu && (
              <button onClick={onBackToMenu} className="speak-button">
                Menu Principal
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <h1>🗣️ Desafio de Pronúncia</h1>
        <p>Ouve, repete e acerta com precisão.</p>
        {playerName && <p>Jogador: <strong>{playerName}</strong></p>}
      </div>

      <ScoreBoard
        correct={correctCount}
        total={totalAttempts}
        targetScore={targetScore}
        consecutiveCorrect={consecutiveCorrect}
      />

      <div className="game-main">
        <div className="word-section">
          <WordCard
            word={currentWord}
            isActive={true}
          />
        </div>

        <div className="pronunciation-section">
          <h3>A tua vez!</h3>
          <p>Ouve a palavra e depois grava a tua pronúncia</p>
          <PronunciationChecker
            targetWord={currentWord.text}
            onResult={handlePronunciationResult}
            isDisabled={false}
          />
        </div>
      </div>

      <div className="word-progress">
        <p>
          Palavra {currentWordIndex + 1} de {words.length}
        </p>
        <div className="word-indicators">
          {words.map((word, index) => (
            <div
              key={word.id}
              className={`indicator ${
                index === currentWordIndex
                  ? 'active'
                  : wordAttempts[word.id]
                    ? 'completed'
                    : ''
              }`}
              title={word.text}
            />
          ))}
        </div>
      </div>

      {cityModal && (
        <div className="city-modal-overlay" onClick={handleContinueAfterCityModal}>
          <div className="city-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Acertaste! {cityModal.city}</h3>
            <p>{cityModal.description}</p>

            <div className="city-image-wrapper">
              {cityModal.loadingImage && <p>A carregar imagem da cidade...</p>}
              {!cityModal.loadingImage && cityModal.imageUrl && (
                <img src={cityModal.imageUrl} alt={`Vista de ${cityModal.city}`} className="city-image" />
              )}
            </div>

            <button className="reset-button" onClick={handleContinueAfterCityModal}>
              Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
