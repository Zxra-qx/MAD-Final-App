import GameButton from "./GameButton";

interface PlayAgainButtonProps {
    onPress: () => void;
}

export default function PlayAgainButton({ onPress }: PlayAgainButtonProps) {
    return <GameButton title="Play Again" onPress={onPress} />;
}