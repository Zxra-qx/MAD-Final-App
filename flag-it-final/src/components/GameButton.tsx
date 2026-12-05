import { Pressable, Text, StyleSheet, ViewStyle } from "react-native";
import { COLORS } from "../constants/theme";

interface GameButtonProps {
    title: string;
    onPress: () => void;
    disabled?: boolean;
    style?: ViewStyle;
}

export default function GameButton({
    title,
    onPress,
    disabled = false,
    style,
}: GameButtonProps) {
    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            style={({ pressed }) => [
                styles.button,
                style,
                pressed && styles.pressed,
                disabled && styles.disabled,
            ]}
        >
            <Text style={styles.text}>{title}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: COLORS.button,
        minWidth: 180,
        paddingVertical: 12,
        paddingHorizontal: 22,
        borderRadius: 999,
        alignItems: "center",
        justifyContent: "center",
        marginVertical: 8,
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 4,
    },
    text: {
        color: COLORS.buttonText,
        fontSize: 18,
        fontWeight: "700",
    },
    pressed: {
        opacity: 0.85,
    },
    disabled: {
        opacity: 0.5,
    },
});