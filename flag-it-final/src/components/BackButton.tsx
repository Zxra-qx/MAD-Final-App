import { Pressable, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../constants/theme";

export default function BackButton() {
    const router = useRouter();

    return (
        <Pressable
            onPress={() => {
                if (router.canGoBack()) {
                    router.back();
                } else {
                    router.replace("/");
                }
            }}
            style={styles.button}
        >
            <Text style={styles.text}>‹</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        position: "absolute",
        top: 18,
        left: 16,
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10,
    },
    text: {
        color: COLORS.title,
        fontSize: 22,
        fontWeight: "700",
    },
});