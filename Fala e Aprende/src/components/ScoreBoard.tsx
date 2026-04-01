import React from 'react';
import { FaFire } from 'react-icons/fa';

interface ScoreBoardProps {
  correct: number;
  total: number;
  targetScore: number; // Number of correct words to win
  consecutiveCorrect: number;
}

export const ScoreBoard: React.FC<ScoreBoardProps> = ({
  correct,
  total,
  targetScore,
  consecutiveCorrect,
}) => {
  const progressPercentage = (correct / targetScore) * 100;
  const isWon = correct >= targetScore;

  return (
    <div className="scoreboard">
      <div className="score-header">
        <h2>Your Progress</h2>
        {isWon && <div className="win-badge">🏆 Victory!</div>}
      </div>

      <div className="score-stats">
        <div className="stat-item">
          <div className="stat-label">Correct Words</div>
          <div className="stat-value">
            {correct}/{targetScore}
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-label">Attempts</div>
          <div className="stat-value">{total}</div>
        </div>

        {consecutiveCorrect > 0 && (
          <div className="stat-item">
            <div className="stat-label">
              <FaFire size={16} /> Streak
            </div>
            <div className="stat-value">{consecutiveCorrect}</div>
          </div>
        )}
      </div>

      <div className="progress-bar-container">
        <div
          className="progress-bar"
          style={{ width: `${Math.min(progressPercentage, 100)}%` }}
        >
          <span className="progress-text">{Math.round(progressPercentage)}%</span>
        </div>
      </div>

      <div className="remaining">
        {!isWon && (
          <p>
            {targetScore - correct} more correct pronunciation{targetScore - correct !== 1 ? 's' : ''} to complete!
          </p>
        )}
      </div>

      {isWon && (
        <div className="victory-message">
          <p>🎊 Congratulations! You completed the challenge! 🎊</p>
        </div>
      )}
    </div>
  );
};
