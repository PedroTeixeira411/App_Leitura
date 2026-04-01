import { useMemo, useState } from 'react'
import { GameContainer } from './components/GameContainer'
import { getRandomFinnishCityWords } from './data/finlandCities'
import type { LeaderboardEntry } from './types'
import './App.css'

const LEADERBOARD_KEY = 'fala-aprende-leaderboard'
const ADMIN_CLEAR_PASSWORD = 'admin1234'

type Screen = 'menu' | 'play' | 'results'

function buildRandomWordsSet(count: number) {
  return getRandomFinnishCityWords(count)
}

function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const saved = localStorage.getItem(LEADERBOARD_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved) as LeaderboardEntry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [nameInput, setNameInput] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [gameWords, setGameWords] = useState(() => buildRandomWordsSet(45))
  const [gameSeed, setGameSeed] = useState(1)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => loadLeaderboard())

  const sortedLeaderboard = useMemo(() => {
    return [...leaderboard].sort((a, b) => {
      if (b.correct !== a.correct) return b.correct - a.correct
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy
      if (a.attempts !== b.attempts) return a.attempts - b.attempts
      return new Date(b.playedAt).getTime() - new Date(a.playedAt).getTime()
    })
  }, [leaderboard])

  const startGame = () => {
    const trimmed = nameInput.trim()
    if (trimmed.length < 2) {
      return
    }
    setPlayerName(trimmed)
    setGameWords(buildRandomWordsSet(45))
    setGameSeed((prev) => prev + 1)
    setScreen('play')
  }

  const handleGameComplete = (score: { correct: number; total: number }) => {
    const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0
    const entry: LeaderboardEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      playerName,
      correct: score.correct,
      attempts: score.total,
      accuracy,
      playedAt: new Date().toISOString(),
    }

    const updated = [...leaderboard, entry].slice(-100)
    setLeaderboard(updated)
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated))
  }

  const startAnotherRandomGame = () => {
    setGameWords(buildRandomWordsSet(45))
    setGameSeed((prev) => prev + 1)
    setScreen('play')
  }

  const clearLeaderboard = () => {
    const input = window.prompt('Insere a password de administrador para limpar os resultados:')
    if (input !== ADMIN_CLEAR_PASSWORD) {
      window.alert('Password incorreta. Os resultados nao foram apagados.')
      return
    }
    setLeaderboard([])
    localStorage.removeItem(LEADERBOARD_KEY)
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-content">
          <h1>🍪 Fala e Aprende</h1>
          <p>Treino com cidades da Finlandia, com imagem e curiosidades em cada acerto.</p>
        </div>
      </header>

      <main className="app-main">
        {screen === 'menu' && (
          <section className="menu-panel">
            <h2>Menu Principal</h2>
            <p className="menu-subtitle">Escolhe uma opcao para comecar.</p>

            <label htmlFor="playerName" className="menu-label">Nome do jogador</label>
            <input
              id="playerName"
              className="menu-input"
              placeholder="Escreve o teu nome"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />

            <div className="menu-actions">
              <button className="menu-btn menu-btn-primary" onClick={startGame}>Jogar</button>
              <button className="menu-btn menu-btn-secondary" onClick={() => setScreen('results')}>Ver Resultados</button>
            </div>
          </section>
        )}

        {screen === 'results' && (
          <section className="menu-panel">
            <h2>Leaderboard</h2>
            <p className="menu-subtitle">Top jogadores com melhor desempenho.</p>

            <div className="leaderboard-list">
              {sortedLeaderboard.length === 0 && <p>Ainda nao ha resultados gravados.</p>}
              {sortedLeaderboard.map((entry, index) => (
                <div className="leaderboard-item" key={entry.id}>
                  <strong>#{index + 1} {entry.playerName}</strong>
                  <span>{entry.correct} corretas</span>
                  <span>{entry.accuracy}% precisao</span>
                  <span>{entry.attempts} tentativas</span>
                </div>
              ))}
            </div>

            <div className="menu-actions">
              <button className="menu-btn menu-btn-primary" onClick={() => setScreen('menu')}>Voltar ao Menu</button>
              <button className="menu-btn menu-btn-secondary" onClick={clearLeaderboard}>Limpar Resultados</button>
            </div>
          </section>
        )}

        {screen === 'play' && (
          <GameContainer
            key={String(gameSeed)}
            words={gameWords}
            playerName={playerName}
            targetScore={3}
            onGameComplete={handleGameComplete}
            onBackToMenu={() => setScreen('menu')}
            onPlayAgain={startAnotherRandomGame}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>🎮 Treina como no Duolingo: ouvir, repetir e acertar com precisão</p>
      </footer>
    </div>
  )
}

export default App
