import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

import ScreenContainer from "../components/ScreenContainer";
import AppHeader from "../components/AppHeader";
import GameButton from "../components/GameButton";
import BackButton from "../components/BackButton";
import { useGame } from "../context/GameContext";

export default function PlayScreen() {
    const router = useRouter();
    const { resetGame } = useGame();

    return (
        <ScreenContainer showBottomGlobe>
            <BackButton />

            <AppHeader
                title="Flag It!"
                subtitle="Choose a Game Mode"
            />

            <View style={styles.content}>
                <GameButton
                    title="Multiple Choice"
                    onPress={() => {
                        resetGame();
                        router.push("/multiple-choice");
                    }}
                />

                <GameButton
                    title="Flag Reveal"
                    onPress={() => {
                        resetGame();
                        router.push("/flag-reveal");
                    }}
                />

                <GameButton
                    title="Continent Quiz"
                    onPress={() => {
                        resetGame();
                        router.push("/continent");
                    }}
                />
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    content: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 100,
    },
});
