import { Image, StyleSheet } from "react-native";

interface GlobeImageProps {
    size?: number;
}

export default function GlobeImage({ size = 250 }: GlobeImageProps) {
    return (
        <Image
            source={require("../../assets/images/Globe.png")}
            style={[styles.image, { width: size, height: size }]}
            resizeMode="contain"
        />
    );
}

const styles = StyleSheet.create({
    image: {
        alignSelf: "center",
        marginVertical: 20,
    },
});
