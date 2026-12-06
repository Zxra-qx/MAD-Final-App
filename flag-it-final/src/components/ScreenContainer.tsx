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
                    <Image
                        source={require("../../assets/images/Globe.png")}
                        style={styles.bottomGlobe}
                        resizeMode="cover"
                    />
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
    bottomGlobe: {
        position: "absolute",
        bottom: -70,
        left: -40,
        width: 420,
        height: 420,
        opacity: 0.7,
    },
});
