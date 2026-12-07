import { ReactNode } from "react";
import {
    View,
    StyleSheet,
    SafeAreaView,
    Image,
} from "react-native";
import { COLORS } from "../constants/theme";

interface ScreenContainerProps {
    children: ReactNode;
    showBottomGlobe?: boolean;
}

export default function ScreenContainer({
    children,
    showBottomGlobe = false,
}: ScreenContainerProps) {
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {showBottomGlobe && (
                    <View
                        style={styles.globeContainer}
                        pointerEvents="none"
                    >
                        <Image
                            source={require("../../assets/images/Globe.png")}
                            style={styles.bottomGlobe}
                            resizeMode="contain"
                        />
                    </View>
                )}

                {children}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingHorizontal: 24,
        overflow: "hidden",
    },
    globeContainer: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        justifyContent: "center",
        alignItems: "center",
    },
    bottomGlobe: {
        width: 420,
        height: 420,
        opacity: 0.7,
    },
});
