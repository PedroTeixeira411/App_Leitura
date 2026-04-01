# 🍪 Fala e Aprende - Pronunciation Learning Game

A fun and interactive Portuguese pronunciation learning game inspired by fortune cookies (bolinhos da sorte). Students challenge themselves by pronouncing words while an AI validates their pronunciation.

## Features

✨ **Interactive Pronunciation Practice**
- Real-time speech recognition using Web Speech API
- AI-powered pronunciation validation
- Visual and audio feedback
- Progressive difficulty with word streak tracking

🎮 **Gamification**
- Achievement system (3 consecutive correct pronunciations to win)
- Progress tracking with visual indicators
- Confidence score for each attempt
- Celebration animations on victory

🎨 **Beautiful UI**
- Modern gradient design inspired by fortune cookies theme
- Responsive layout for all devices
- Smooth animations and transitions
- Accessibility-focused design

🗣️ **Portuguese Focus**
- Optimized for European Portuguese (pt-PT)
- Supports accent-independent pronunciation matching
- Educational words related to traditions and learning

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to project folder:
```bash
cd "Fala e Aprende"
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will start at `http://localhost:5173`

## Usage

### Playing the Game

1. **Listen** - Click the speaker icon to hear the word's correct pronunciation
2. **Record** - Click the microphone button and speak the word
3. **Compare** - The AI will check your pronunciation against the correct one
4. **Progress** - Get 3 correct words to complete the challenge!

### Adding Custom Words

Edit `src/App.tsx` and modify the `sampleWords` array:

```typescript
const sampleWords: Word[] = [
  { id: '1', text: 'Your Word Here' },
  { id: '2', text: 'Another Word' },
  // Add more words...
]
```

### Changing Target Score

Modify the `targetScore` prop in `GameContainer`:

```typescript
<GameContainer
  words={sampleWords}
  targetScore={4}  // Change this number
  onGameComplete={(score) => {
    console.log('Game completed:', score)
  }}
/>
```

## Project Structure

```
src/
├── components/
│   ├── GameContainer.tsx    # Main game orchestrator
│   ├── WordCard.tsx         # Word display with TTS
│   ├── PronunciationChecker.tsx  # Recording and validation
│   └── ScoreBoard.tsx       # Progress tracking
├── services/
│   └── speechService.ts     # Speech recognition & TTS logic
├── types.ts                 # TypeScript interfaces
├── App.tsx                  # Main app component
├── App.css                  # Styling
└── index.css                # Global styles
```

## How It Works

### Speech Recognition Algorithm

The app uses a **Levenshtein distance algorithm** to compare pronunciations:

1. Normalize both the target word and user input (lowercase, remove spaces/punctuation)
2. Calculate edit distance (minimum changes needed to transform one string to another)
3. Compute similarity score: `(length - distance) / length`
4. Mark as correct if similarity ≥ 70%

This approach allows for:
- Minor pronunciation variations
- Natural speech patterns
- Regional accent tolerance

### Technology Stack

- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Speech APIs**:
  - Web Speech API (Recognition) - browser native, no API key needed
  - Web Speech API (Synthesis) - browser native text-to-speech
- **UI Components**: React Icons
- **Styling**: Custom CSS with gradient design

## Browser Compatibility

- ✅ Chrome/Edge 25+
- ✅ Firefox 25+
- ✅ Safari 14.1+
- ✅ Opera 27+

**Note**: The Web Speech API works best on desktop and newer mobile browsers. Microphone permissions are required.

## Future Enhancements

- 🔗 Integration with Google Cloud Speech-to-Text for better accuracy
- 📊 User progress tracking and statistics
- 🌍 Multi-language support beyond Portuguese
- 👥 Multiplayer competitive mode
- 🏆 Leaderboard system
- 📱 Progressive Web App (PWA) capabilities
- 🎓 Teachers dashboard for content management

## Building for Production

```bash
npm run build
```

The built files will be in the `dist/` folder.

Preview the production build:

```bash
npm run preview
```

## Troubleshooting

### Microphone not working?
- Check browser permissions for microphone access
- Ensure your device has a working microphone
- Try a different browser
- Check Windows/macOS sound settings

### Can't hear pronunciation?
- Check system volume
- Allow browser speaker access
- Try clicking the speaker button again

### Words not being recognized correctly?
- Speak clearly and at a normal pace
- Avoid background noise
- Try using a better microphone
- Check that the target language is Portuguese

## License

Educational use. Feel free to modify and adapt for your teaching needs.

## Contributing

Suggestions for improvements? Feel free to expand the word lists, add new languages, or enhance the UI!

---

Made with ❤️ for Portuguese language learners everywhere! 🇵🇹
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
