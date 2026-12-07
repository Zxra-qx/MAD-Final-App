import { Pressable, StyleSheet } from "react-native";
import CustomText from "./CustomText";
import { COLORS } from "../constants/theme";
 
export type AnswerState =
  | "default"
  | "correct"
  | "incorrect"
  | "disabled";
 
interface AnswerButtonProps {
  label: string;
  onPress: () => void;
  state?: AnswerState;
  disabled?: boolean;
}
 
export default function AnswerButton({
  label,
  onPress,
  state = "default",
  disabled = false,
}: AnswerButtonProps) {
  return (
<Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        state === "correct" && styles.correct,
        state === "incorrect" && styles.incorrect,
        state === "disabled" && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
>
<CustomText
        fontSize={18}
        fontWeight="700"
        color={COLORS.title}
>
        {label}
</CustomText>
</Pressable>
  );
}
 
const styles = StyleSheet.create({
  button: {
    width: "100%",
    backgroundColor: COLORS.white,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignItems: "center",
    marginBottom: 12,
 
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
 
  correct: {
    backgroundColor: "#BEF2C4",
  },
 
  incorrect: {
    backgroundColor: "#F5C2C7",
  },
 
  disabled: {
    opacity: 0.55,
  },
 
  pressed: {
    opacity: 0.8,
  },
});
