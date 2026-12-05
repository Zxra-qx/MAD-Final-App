import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants/theme";

interface AppHeaderProps {
    title?: string;
    subtitle?: string;
}

export default function AppHeader({
    title = "Flag It!",
    subtitle,
}: AppHeaderProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
        marginTop: 18,
        marginBottom: 16,
    },
    title: {
        fontSize: 34,
        fontWeight: "800",
        color: COLORS.title,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.title,
        marginTop: 18,
        textAlign: "center",
    },
});