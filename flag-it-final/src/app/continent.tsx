import { StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";

import ScreenContainer from "../components/ScreenContainer";
import AppHeader from "../components/AppHeader";
import GameButton from "../components/GameButton";
import BackButton from "../components/BackButton";
import { useGame } from "../context/GameContext";

const continents = [
    "Africa",
    "Asia",
    "Europe",
    "North America",
    "South America",
    "Oceania",
];

export default function ContinentScreen() {
    const router = useRouter();
    const { resetGame } = useGame();

    return (
        <ScreenContainer showBottomGlobe>
            <BackButton />

            <AppHeader
                title="Flag It!"
                subtitle="Choose a Continent"
            />

            <ScrollView contentContainerStyle={styles.content}>
                {continents.map((continent) => (
                    <GameButton
                        key={continent}
                        title={continent}
                        onPress={() => {
                            resetGame();
                            router.push({
                                pathname: "/multiple-choice",
                                params: { continent },
                            });
                        }}
                    />
                ))}
            </ScrollView>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    content: {
        flexGrow: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 20,
    },
});
