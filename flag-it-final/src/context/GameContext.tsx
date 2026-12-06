
import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

interface Answer {
  country: string;
  isCorrect: boolean;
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
}

const GameContext = createContext<GameContextType | undefined>(
  undefined
);

export function GameProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answer[]>([]);

  // Record a correct answer
  const addCorrectAnswer = (country: string) => {
    setAnswers((previous) => [
      ...previous,
      { country, isCorrect: true },
    ]);
  };

  // Record an incorrect answer
  const addIncorrectAnswer = (country: string) => {
    setAnswers((previous) => [
      ...previous,
      { country, isCorrect: false },
    ]);
  };

  // Calculate scores
  const correctAnswers = answers.filter(
    (answer) => answer.isCorrect
  ).length;

  const incorrectAnswers = answers.filter(
    (answer) => !answer.isCorrect
  ).length;

  const totalQuestions = answers.length;
  const score = correctAnswers;

  // Reset the game
  const resetGame = () => {
    setAnswers([]);
  };

  return (
    <GameContext.Provider
      value={{
        correctAnswers,
        incorrectAnswers,
        totalQuestions,
        score,
        answers,
        addCorrectAnswer,
        addIncorrectAnswer,
        resetGame,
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
