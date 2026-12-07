import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

import ScreenContainer from "../components/ScreenContainer";
import AppHeader from "../components/AppHeader";
import GlobeImage from "../components/GlobeImage";
import GameButton from "../components/GameButton";

export default function HomeScreen() {
    const router = useRouter();

    return (
        <ScreenContainer>
            <View style={styles.content}>
                <AppHeader title="Flag It!" />

                <GlobeImage size={250} />

                <View style={styles.buttonGroup}>
                    <GameButton
                        title="Play!"
                        onPress={() => router.push("/play")}
                    />
                </View>
            </View>
        </ScreenContainer>
    );
}

const styles = StyleSheet.create({
    content: {
        flex: 1,
        justifyContent: "center",
        paddingBottom: 40,
    },
    buttonGroup: {
        marginTop: 10,
        alignItems: "center",
    },
});
