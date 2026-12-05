import { useRouter } from "expo-router";
import GameButton from "./GameButton";

export default function HomeButton() {
    const router = useRouter();

    return <GameButton title="Home" onPress={() => router.replace("/")} />;
}