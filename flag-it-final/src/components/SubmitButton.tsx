import GameButton from "./GameButton";

interface SubmitButtonProps {
    onPress: () => void;
    disabled?: boolean;
}

export default function SubmitButton({
    onPress,
    disabled = false,
}: SubmitButtonProps) {
    return <GameButton title="Submit" onPress={onPress} disabled={disabled} />;
}