import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const HISTORY_KEY = "flag-it:flag-reveal-history";

interface Answer {
  country: string;
  isCorrect: boolean;
}

export interface FlagRevealGuess {
  typed: string;
  confirmedCountry?: string;
  correct: boolean;
}

interface FlagRevealRound {
  country: string;
  won: boolean;
  guesses: FlagRevealGuess[];
}

interface GameContextType {
  correctAnswers: number;
  incorrectAnswers: number;
  totalQuestions: number;
  score: number;
  answers: Answer[];
  addCorrectAnswer: (country: string) => void;
  addIncorrectAnswer: (country: string) => void;
  resetGame: () => void;
  flagRevealHistory: FlagRevealRound[];
  saveFlagRevealRound: (round: FlagRevealRound) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [flagRevealHistory, setFlagRevealHistory] = useState<FlagRevealRound[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const pendingWrite = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const stored = await AsyncStorage.getItem(HISTORY_KEY);
        const saved: FlagRevealRound[] = stored ? JSON.parse(stored) : [];

        if (!active) return;

        if (Array.isArray(saved)) {
          setFlagRevealHistory((current) => [...current, ...saved]);
        }

        setHistoryLoaded(true);
      } catch (error) {
        console.warn("Couldn’t read Flag Reveal history.", error);
      }
    }

    void loadHistory();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!historyLoaded) return;

    const snapshot = JSON.stringify(flagRevealHistory);
    pendingWrite.current = pendingWrite.current
      .then(() => AsyncStorage.setItem(HISTORY_KEY, snapshot))
      .catch((error) => {
        console.warn("Couldn’t save Flag Reveal history.", error);
      });
  }, [flagRevealHistory, historyLoaded]);

  const addCorrectAnswer = useCallback((country: string) => {
    setAnswers((previous) => [...previous, { country, isCorrect: true }]);
  }, []);

  const addIncorrectAnswer = useCallback((country: string) => {
    setAnswers((previous) => [...previous, { country, isCorrect: false }]);
  }, []);

  const resetGame = useCallback(() => {
    setAnswers([]);
  }, []);

  const saveFlagRevealRound = useCallback((round: FlagRevealRound) => {
    setFlagRevealHistory((previous) => [round, ...previous]);
  }, []);

  const correctAnswers = answers.filter((answer) => answer.isCorrect).length;

  return (
    <GameContext.Provider
      value={{
        correctAnswers,
        incorrectAnswers: answers.length - correctAnswers,
        totalQuestions: answers.length,
        score: correctAnswers,
        answers,
        addCorrectAnswer,
        addIncorrectAnswer,
        resetGame,
        flagRevealHistory,
        saveFlagRevealRound,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error("useGame must be used inside GameProvider");
  }

  return context;
}
