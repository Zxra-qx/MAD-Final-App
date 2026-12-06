import { useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useGame } from "../context/GameContext";
import GlobeImage from "../components/GlobeImage";

export default function ResultsScreen() {
  const router = useRouter();

  const {
    correctAnswers,
    incorrectAnswers,
    totalQuestions,
    score,
    answers,
    resetGame,
  } = useGame();

  // Calculate the percentage
  const percentage =
    totalQuestions > 0
      ? Math.round((score / totalQuestions) * 100)
      : 0;

  // Restart the game
  const handlePlayAgain = () => {
    resetGame();
    router.replace("/play");
  };

  // Return to the home screen
  const handleReturnHome = () => {
    resetGame();
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>

        <Text style={styles.title}>Flag It!</Text>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>Quiz Results</Text>
        </View>

        <Text style={styles.heading}>Great Job!</Text>

        <Text style={styles.subtitle}>
          You completed the quiz!
        </Text>

        <GlobeImage size={150} />

        {/* Final score */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreTitle}>
            Your Final Score
          </Text>

          <Text style={styles.score}>
            {score} / {totalQuestions}
          </Text>

          <Text style={styles.percentage}>
            {percentage}% Correct
          </Text>
        </View>

        {/* Correct and incorrect answers */}
        <View style={styles.statsRow}>
          <View style={styles.correctCard}>
            <Text style={styles.correctText}>
              {correctAnswers} Correct
            </Text>
          </View>

          <View style={styles.incorrectCard}>
            <Text style={styles.incorrectText}>
              {incorrectAnswers} Incorrect
            </Text>
          </View>
        </View>

        {/* Answer summary */}
        <Text style={styles.summaryTitle}>
          Answer Summary
        </Text>

        {answers.length === 0 && (
          <Text style={styles.emptyText}>
            No answers recorded yet.
          </Text>
        )}

        {answers.map((answer, index) => (
          <View key={index} style={styles.answerRow}>
            <Text style={styles.country}>
              {answer.country}
            </Text>

            <Text
              style={
                answer.isCorrect
                  ? styles.correctText
                  : styles.incorrectText
              }
            >
              {answer.isCorrect ? "Correct" : "Incorrect"}
            </Text>
          </View>
        ))}

        {/* Play Again button */}
        <Pressable
          style={styles.button}
          onPress={handlePlayAgain}
        >
          <Text style={styles.buttonText}>
            Play Again
          </Text>
        </Pressable>

        {/* Return Home button */}
        <Pressable
          style={styles.button}
          onPress={handleReturnHome}
        >
          <Text style={styles.buttonText}>
            Return Home
          </Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#BED3EF",
  },

  content: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    padding: 16,
    paddingBottom: 40,
    alignItems: "center",
  },

  title: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#000000",
    marginBottom: 12,
  },

  badge: {
    backgroundColor: "#BEF2C4",
    borderRadius: 25,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 16,
  },

  badgeText: {
    fontSize: 20,
    fontWeight: "bold",
  },

  heading: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },

  scoreCard: {
    width: "100%",
    backgroundColor: "#DFF3DE",
    borderRadius: 18,
    padding: 12,
    alignItems: "center",
    marginBottom: 10,
  },

  scoreTitle: {
    fontSize: 25,
    fontWeight: "bold",
  },

  score: {
    fontSize: 58,
    fontWeight: "bold",
  },

  percentage: {
    fontSize: 22,
    fontWeight: "bold",
  },

  statsRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginBottom: 8,
  },

  correctCard: {
    flex: 1,
    backgroundColor: "#BEF2C4",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
  },

  incorrectCard: {
    flex: 1,
    backgroundColor: "#E5DADF",
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: "center",
  },

  correctText: {
    color: "#386744",
    fontSize: 20,
    fontWeight: "bold",
  },

  incorrectText: {
    color: "#934454",
    fontSize: 20,
    fontWeight: "bold",
  },

  summaryTitle: {
    alignSelf: "flex-start",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },

  answerRow: {
    width: "100%",
    backgroundColor: "#E8F1FC",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },

  country: {
    flex: 1,
    fontSize: 18,
    fontWeight: "bold",
  },

  emptyText: {
    fontSize: 16,
    marginVertical: 12,
  },

  button: {
    width: "100%",
    backgroundColor: "#BEF2C4",
    borderRadius: 35,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 8,
  },

  buttonText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000000",
  },
});
